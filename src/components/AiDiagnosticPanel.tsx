import { useState } from 'react';
import { Sparkles, HelpCircle, ShieldAlert, Clock, ListTodo, RefreshCw, Layers } from 'lucide-react';
import { Asset, AIDiagnosticReport } from '../types';

interface AiDiagnosticPanelProps {
  asset: Asset;
}

export default function AiDiagnosticPanel({ asset }: AiDiagnosticPanelProps) {
  const [report, setReport] = useState<AIDiagnosticReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const steps = [
    'Lendo barramento IoT de vibração e temperatura...',
    'Separando harmônicos de vibração e desalinhamento estrutural...',
    'Cruzando cargas em tempo real contra limitações ISO 10816...',
    'Invocando motor Generativo IA para mapeamento preditivo...',
    'Finalizando sumário técnico de engenharia ArcelorMittal...'
  ];

  const handleDiagnose = async () => {
    setLoading(true);
    setError(null);
    setReport(null);
    setLoadingStep(0);

    // Advanced loading state simulation with intervals
    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1200);

    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assetName: asset.name,
          metrics: asset.metrics,
          tag: asset.tag,
          sector: asset.sector,
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao comunicar com o servidor de Diagnóstico.');
      }

      const data = await response.json();
      setReport(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro inesperado.');
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const getRiskStyles = (risk: string) => {
    switch (risk) {
      case 'CRÍTICO':
      case 'CRITICO':
        return 'bg-red-50 text-brand-red border-red-200';
      case 'MODERADO':
        return 'bg-amber-50 text-brand-orange border-amber-200';
      default:
        return 'bg-green-50 text-green-700 border-green-200';
    }
  };

  return (
    <div className="bg-brand-paper p-5 rounded-2xl border border-brand-border space-y-4" id="ai-diagnostic-panel">
      <div className="flex justify-between items-center pb-2 border-b border-brand-border">
        <div>
          <h3 className="font-display font-black text-white text-base flex items-center space-x-2 uppercase italic tracking-tight">
            <Sparkles className="h-5 w-5 text-brand-orange animate-pulse" />
            <span>Diagnóstico Preditivo por IA</span>
          </h3>
          <p className="text-xs text-gray-400 font-sans">
            Gere análises profundas integradas com o modelo de IA do Gemini
          </p>
        </div>
      </div>

      {!report && !loading && !error && (
        <div className="py-8 flex flex-col items-center justify-center text-center px-4 space-y-4">
          <div className="p-4 rounded-full bg-orange-500/10 text-brand-orange">
            <Layers className="h-8 w-8 text-brand-orange" />
          </div>
          <div className="max-w-xs space-y-2">
            <p className="font-bold text-white text-sm">
              Nenhum diagnóstico gerado para esta janela
            </p>
            <p className="text-xs text-gray-400">
              Clique no botão abaixo para analisar a assinatura de vibração e temperatura contra falhas estruturais.
            </p>
          </div>
          
          <button
            id="trigger-ai-diagnosis"
            onClick={handleDiagnose}
            className="w-full py-4 bg-brand-orange text-black hover:bg-white transition-colors flex items-center justify-between px-6 font-black italic tracking-tighter uppercase cursor-pointer"
          >
            <span>Gerar Recomendação (Gemini)</span>
            <span>→</span>
          </button>
        </div>
      )}

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 px-4" id="ai-loader">
          <RefreshCw className="h-10 w-10 text-brand-orange animate-spin" />
          <div className="space-y-1 max-w-sm">
            <span className="text-xs font-mono font-bold text-brand-orange uppercase tracking-widest block">
              Processando Telemetria
            </span>
            <p className="font-sans font-medium text-gray-300 text-sm animate-pulse">
              {steps[loadingStep]}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/30 text-red-400 space-y-2 text-xs" id="ai-error">
          <p className="font-bold flex items-center space-x-1.5 uppercase font-mono">
            <ShieldAlert className="h-4 w-4" />
            <span>Erro na Consulta da IA</span>
          </p>
          <p>{error}</p>
          <button
            onClick={handleDiagnose}
            className="mt-2 text-xs font-bold text-white underline block cursor-pointer"
          >
            Tentar Novamente
          </button>
        </div>
      )}

      {report && !loading && (
        <div className="space-y-4 animate-fade-in" id="ai-report-output">
          {/* Risk and time-to-failure block */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={`p-3 rounded-xl border flex items-center space-x-3 ${getRiskStyles(report.riskLevel)}`}>
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-[9px] uppercase font-mono font-bold tracking-wider opacity-75">Nível de Risco</p>
                <p className="font-display font-bold text-sm tracking-tight">{report.riskLevel}</p>
              </div>
            </div>

            <div className="p-3 bg-neutral-900 border border-neutral-800 rounded-xl flex items-center space-x-3 text-gray-300">
              <Clock className="h-5 w-5 text-gray-400 shrink-0" />
              <div>
                <p className="text-[9px] uppercase font-mono font-bold tracking-wider text-gray-400">Útil Previsto pré-Falha</p>
                <p className="font-display font-bold text-sm text-white">{report.estimatedTimeToFailure}</p>
              </div>
            </div>
          </div>

          {/* Probable Cause */}
          <div className="p-4 bg-neutral-900 rounded-xl space-y-1.5 border border-brand-border">
            <p className="text-[9px] uppercase text-gray-400 font-mono font-bold tracking-wider">Causa Física Mapeada</p>
            <p className="text-xs text-gray-300 font-sans leading-relaxed">
              {report.probableCause}
            </p>
          </div>

          {/* Step-by-Step Technical recommendations */}
          <div className="space-y-2">
            <div className="flex items-center space-x-1.5">
              <ListTodo className="h-4 w-4 text-brand-orange" />
              <p className="text-xs font-bold text-white font-sans uppercase">
                Plano de Ação Sugerido para Equipe de Manutenção:
              </p>
            </div>
            <ul className="space-y-2">
              {report.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2 items-start text-xs text-gray-300 font-sans">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-brand-orange text-[10px] font-black text-black font-mono">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono pt-2 border-t border-brand-border">
            <span>IA: {report.diagnosedAt ? new Date(report.diagnosedAt).toLocaleTimeString() : 'Recent'}</span>
            <button
              onClick={handleDiagnose}
              className="font-bold flex items-center space-x-1 text-gray-400 hover:text-brand-orange transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Gerar Nova Análise</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
