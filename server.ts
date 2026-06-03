import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with custom User-Agent for AI Studio tracking
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey !== '') {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Gemini API initialized successfully.');
  } catch (err) {
    console.error('Error initializing Gemini SDK:', err);
  }
} else {
  console.log('GEMINI_API_KEY is not defined or is placeholder. Using developer local analyzer mode.');
}

// Static/Data Fallback for the AI diagnostic in case Gemini is offline or unconfigured
function generateLocalDiagnostic(assetName: string, metrics: any) {
  const isVibrationAnomalous = metrics.vibration > 6.0;
  const isTemperatureAnomalous = metrics.temperature > 85;
  const isPressureAnomalous = metrics.pressure > 18 || metrics.pressure < 4;

  let riskLevel: 'BAIXO' | 'MODERADO' | 'CRÍTICO' = 'BAIXO';
  let probableCause = 'Ativo operando dentro da margem de projeto nominal.';
  let estimatedTimeToFailure = 'Sem risco iminente (> 120 dias)';
  const recommendations: string[] = [
    'Manter cronograma de lubrificação preventiva mensal.',
    'Verificar reaperto da fixação estrutural na próxima parada programada.',
  ];

  if (isVibrationAnomalous && isTemperatureAnomalous) {
    riskLevel = 'CRÍTICO';
    probableCause = `Desalinhamento axial severo combinado a desgaste avançado nos rolamentos principais de acoplamento do ${assetName}. Sinais de fadiga térmica secundária detectada.`;
    estimatedTimeToFailure = 'Fração de 48 a 72 horas operacionais';
    recommendations.unshift(
      'Intervenção emergencial: Parar o equipamento imediatamente para alinhamento a laser.',
      'Substituir rolamentos vedados da série principal.',
      'Realizar análise de termografia térmica detalhada nas caixas de mancal.'
    );
  } else if (isVibrationAnomalous) {
    riskLevel = 'MODERADO';
    probableCause = `Soltura mecânica estrutural ou desbalanceamento rotativo dinâmico do rotor principal. Vibração residual atual em ${metrics.vibration.toFixed(1)} mm/s ultrapassa a classe limite ISO 10816.`;
    estimatedTimeToFailure = 'Aproximadamente 10 a 15 dias operacionais';
    recommendations.unshift(
      'Inspecionar e realizar balanceamento dinâmico em campo.',
      'Verificar torque de fixação dos parafusos de ancoragem e base resiliente.'
    );
  } else if (isTemperatureAnomalous) {
    riskLevel = 'MODERADO';
    probableCause = `Restrição de fluxo na tubulação do fluido refrigerante ou degradação química do lubrificante de alta viscosidade sob carga severa do ${assetName}.`;
    estimatedTimeToFailure = 'Aproximadamente 7 a 10 dias operacionais';
    recommendations.unshift(
      'Coletar amostra de lubrificante para análise física e presença de limalhas.',
      'Verificar funcionamento e purga das válvulas reguladoras do trocador de calor.'
    );
  } else if (isPressureAnomalous) {
    riskLevel = 'MODERADO';
    probableCause = `Flutuação na pressão hidráulica indicando possível microvazamento nas vedações ou desgaste na bomba centrífuga interna.`;
    estimatedTimeToFailure = 'Aproximadamente 15 a 20 dias operacionais';
    recommendations.unshift(
      'Verificar integridade dos retentores de alta pressão.',
      'Inspecionar nível de contaminação e purgar o reservatório.'
    );
  }

  return {
    riskLevel,
    estimatedTimeToFailure,
    probableCause,
    recommendations,
    diagnosedAt: new Date().toISOString(),
  };
}

// Endpoint 1: Technical Diagnostic via Gemini
app.post('/api/diagnose', async (req, res) => {
  const { assetName, metrics, tag, sector } = req.body;

  if (!assetName || !metrics) {
    return res.status(400).json({ error: 'Parâmetros assetName e metrics são obrigatórios.' });
  }

  // If Gemini is not set up, run the ultra-precise local steel physical analyzer
  if (!ai) {
    const backupReport = generateLocalDiagnostic(assetName, metrics);
    return res.json({
      assetName,
      tag: tag || 'N/A',
      sector: sector || 'N/A',
      isAiPowered: false,
      ...backupReport,
    });
  }

  try {
    const prompt = `Aja como um engenheiro especialista em manutenção preditiva e confiabilidade de planta siderúrgica da ArcelorMittal.
    Analise a saúde do seguinte ativo:
    Nome do Ativo: "${assetName}"
    Tag de Campo: "${tag || 'N/A'}"
    Setor Siderúrgico: "${sector || 'N/A'}"

    Leituras atuais dos sensores em tempo real:
    - Vibração: ${metrics.vibration.toFixed(2)} mm/s (Limites normais: 1.0 - 4.5. Limites críticos: > 6.0)
    - Temperatura: ${metrics.temperature.toFixed(1)} °C (Limites normais: 30 - 75 °C. Críticos: > 85 °C)
    - Pressão: ${metrics.pressure.toFixed(1)} bar (Limites normais: 8.0 - 15.0 bar)
    - Corrente Elétrica: ${metrics.current.toFixed(1)} A

    Gere uma análise diagnóstica preditiva precisa e retorne estritamente um código JSON válido com as seguintes propriedades:
    - riskLevel: Grau de risco ("BAIXO", "MODERADO" ou "CRÍTICO")
    - estimatedTimeToFailure: Tempo estimado de operação segura restante antes de falha catastrófica (Ex: "Fração de 48 horas", "15 dias", "Sem risco iminente")
    - probableCause: Descrição técnica detalhada da causa física provável desse comportamento de sensor
    - recommendations: Lista contendo 3 a 5 recomendações de engenharia acionáveis para mitigação.

    Responda em português do Brasil de forma altamente técnica e profissional.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['riskLevel', 'estimatedTimeToFailure', 'probableCause', 'recommendations'],
          properties: {
            riskLevel: {
              type: Type.STRING,
              description: 'Nível de risco: BAIXO, MODERADO ou CRÍTICO',
            },
            estimatedTimeToFailure: {
              type: Type.STRING,
              description: 'Por quanto tempo o ativo pode ainda operar de maneira segura',
            },
            probableCause: {
              type: Type.STRING,
              description: 'A causa técnica provável da anomalia',
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Lista de ações diretas de campo recomendadas para o operador ou técnico',
            },
          },
        },
      },
    });

    const textOutput = response.text;
    if (textOutput) {
      const parsedData = JSON.parse(textOutput.trim());
      return res.json({
        assetName,
        tag: tag || 'N/A',
        sector: sector || 'N/A',
        isAiPowered: true,
        riskLevel: parsedData.riskLevel || 'BAIXO',
        estimatedTimeToFailure: parsedData.estimatedTimeToFailure || 'Sem risco iminente',
        probableCause: parsedData.probableCause || 'Operando normalmente.',
        recommendations: parsedData.recommendations || [],
        diagnosedAt: new Date().toISOString(),
      });
    } else {
      throw new Error('Retorno vazio da geração de conteúdo');
    }
  } catch (error) {
    console.error('Falha na chamada da API Gemini. Utilizando fallback analítico local:', error);
    const backupReport = generateLocalDiagnostic(assetName, metrics);
    return res.json({
      assetName,
      tag: tag || 'N/A',
      sector: sector || 'N/A',
      isAiPowered: false,
      ...backupReport,
    });
  }
});

// Start express server and hook Vite dynamically
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ArcelorMittal Server] Running on port http://localhost:${PORT}`);
  });
}

startServer();
