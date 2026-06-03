import { useState, useEffect, useRef } from 'react';
import { INITIAL_ASSETS } from './data/initialAssets';
import { Asset, MaintenanceTicket, TelemetryHistory, AssetStatus } from './types';
import DashboardStats from './components/DashboardStats';
import AssetCard from './components/AssetCard';
import TelemetryGauges from './components/TelemetryGauges';
import SimulationControls from './components/SimulationControls';
import AiDiagnosticPanel from './components/AiDiagnosticPanel';
import MaintenanceOrders from './components/MaintenanceOrders';
import TelemetryTimerSeries from './components/TelemetryTimerSeries';
import { Shield, Hammer, Clock, BarChart3, AlertOctagon, Power, RefreshCw, Cpu } from 'lucide-react';

export default function App() {
  // 1. Core States
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('hsm-f1');
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([
    {
      id: 'ord-124',
      assetId: 'pr-s-04',
      assetName: 'Ponte Rolante de Panela (Siderurgia 4)',
      status: 'RESOLVIDO',
      priority: 'BAIXA',
      operatorName: 'Lucas Mendes (Sala de Gusa)',
      operatorNotes: 'Lubrificação preventiva regular agendada para os cabos de içamento do gancho principal.',
      technicianName: 'Roberto Costa (Líder Mecânico)',
      technicianNotes: 'Realizado engraxamento completo do tambor de ganchos e vazoes. Amortecedores recalibrados. Operação normal restabelecida.',
      createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      resolvedAt: new Date(Date.now() - 3.5 * 3600 * 1000).toISOString(),
      type: 'PREVENTIVO',
    },
    {
      id: 'ord-125',
      assetId: 'af3-so-02',
      assetName: 'Turbosoprador Axial do Alto-Forno 3',
      status: 'ABERTO',
      priority: 'MÉDIA',
      operatorName: 'Mariana Silveira (Sala de Controle)',
      operatorNotes: 'Elevação contínua na vibração e temperatura do mancal de empuxo. Necessita análise preditiva urgente.',
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      type: 'PREVENTIVO',
    }
  ]);

  // 2. Simulation States
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);
  const [anomalyInjections, setAnomalyInjections] = useState<Record<string, 'vibration' | 'temperature' | 'pressure' | 'nominal'>>({
    'af3-so-02': 'vibration', // Prefill an anomaly to make the simulation interesting from the start
  });

  // 3. Telemetry Timeline Sliding history
  const [histories, setHistories] = useState<Record<string, TelemetryHistory[]>>({
    'hsm-f1': [
      { timestamp: '1', vibration: 2.5, temperature: 56.1, pressure: 12.0 },
      { timestamp: '2', vibration: 2.6, temperature: 57.0, pressure: 12.1 },
      { timestamp: '3', vibration: 2.8, temperature: 58.5, pressure: 12.4 },
    ],
    'af3-so-02': [
      { timestamp: '1', vibration: 3.8, temperature: 72.4, pressure: 14.1 },
      { timestamp: '2', vibration: 4.5, temperature: 78.1, pressure: 14.5 },
      { timestamp: '3', vibration: 5.2, temperature: 81.2, pressure: 14.8 },
    ],
    'sop-ld1': [
      { timestamp: '1', vibration: 5.5, temperature: 80.1, pressure: 7.2 },
      { timestamp: '2', vibration: 6.2, temperature: 84.5, pressure: 5.8 },
      { timestamp: '3', vibration: 6.8, temperature: 88.0, pressure: 4.5 },
    ],
    'pr-s-04': [
      { timestamp: '1', vibration: 1.7, temperature: 41.5, pressure: 10.1 },
      { timestamp: '2', vibration: 1.8, temperature: 42.1, pressure: 10.2 },
    ],
    'b-cr-12': [
      { timestamp: '1', vibration: 2.0, temperature: 45.1, pressure: 9.7 },
      { timestamp: '2', vibration: 2.1, temperature: 45.8, pressure: 9.8 },
    ],
  });

  const selectedAsset = assets.find((a) => a.id === selectedAssetId) || assets[0];

  // 4. Simulated Real-time IoT Interval
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setAssets((prevAssets) =>
        prevAssets.map((asset) => {
          // If the machine is undergoing maintenance, status is locked and we slowly recover health/risk towards nominal without degrading
          if (asset.status === 'MANUTENÇÃO') {
            const currentHealth = Math.min(asset.healthScore + 2, 100);
            const currentRisk = Math.max(asset.failureRisk - 4, 2);
            return {
              ...asset,
              healthScore: currentHealth,
              failureRisk: currentRisk,
            };
          }

          const activeAnomaly = anomalyInjections[asset.id];
          let { vibration, temperature, pressure, current } = asset.metrics;

          // Normal physical fluctuating noise
          const noise = () => (Math.random() - 0.5) * 0.15 * speed;

          // Base sensor drift based on playing status
          vibration += noise();
          temperature += noise() * 0.5;
          pressure += noise() * 0.1;
          current += noise() * 2;

          // Injecting explicit custom anomalies
          if (activeAnomaly === 'vibration') {
            vibration += 0.25 * speed; // vibration grows fast
            temperature += 0.15 * speed; // temperature secondary heating
          } else if (activeAnomaly === 'temperature') {
            temperature += 0.4 * speed; // friction overheat
            vibration += 0.08 * speed;
          } else if (activeAnomaly === 'pressure') {
            pressure -= 0.3 * speed; // hydraulic decay
            vibration += 0.05 * speed;
          } else if (activeAnomaly === 'nominal') {
            // Restore towards nominal averages
            vibration = vibration > 2.5 ? vibration - 0.3 * speed : vibration + noise();
            temperature = temperature > 50 ? temperature - 0.5 * speed : temperature + noise();
            pressure = pressure < 11.0 ? pressure + 0.2 * speed : pressure - 0.2 * speed;
          }

          // Safety floors
          vibration = Math.max(0.2, vibration);
          temperature = Math.max(20.0, temperature);
          pressure = Math.max(0.5, pressure);
          current = Math.max(10, current);

          // Calculate Health Score & Failure Risk depending on thresholds distance
          const vibLimit = asset.thresholds.maxVibration;
          const tempLimit = asset.thresholds.maxTemperature;

          let healthDeduction = 0;
          let riskAddition = 0;

          if (vibration > vibLimit) {
            healthDeduction += (vibration - vibLimit) * 12;
            riskAddition += (vibration - vibLimit) * 15;
          } else if (vibration > vibLimit * 0.8) {
            healthDeduction += 2;
            riskAddition += 3;
          }

          if (temperature > tempLimit) {
            healthDeduction += (temperature - tempLimit) * 4;
            riskAddition += (temperature - tempLimit) * 6;
          } else if (temperature > tempLimit * 0.8) {
            healthDeduction += 1;
            riskAddition += 2;
          }

          if (pressure > asset.thresholds.maxPressure || pressure < asset.thresholds.minPressure) {
            healthDeduction += 5;
            riskAddition += 8;
          }

          let healthScore = Math.max(0, Math.min(100, Math.round(100 - healthDeduction)));
          let failureRisk = Math.max(2, Math.min(99, Math.round(riskAddition)));

          // Cap health score if heavily anomalous
          if (vibration > vibLimit * 1.2 || temperature > tempLimit * 1.1) {
            healthScore = Math.min(healthScore, 30);
          }

          // Calculate final state based on health indices
          let status: AssetStatus = 'NORMAL';
          if (healthScore < 45) {
            status = 'CRITICO';
          } else if (healthScore < 75) {
            status = 'ALERTA';
          }

          return {
            ...asset,
            metrics: { vibration, temperature, pressure, current },
            healthScore,
            failureRisk,
            status,
          };
        })
      );

      // Record sliding telemetry timeline
      setAssets((currentAssets) => {
        setHistories((prevHistories) => {
          const updated: Record<string, TelemetryHistory[]> = {};
          currentAssets.forEach((asset) => {
            const currentHistory = prevHistories[asset.id] || [];
            const freshSample: TelemetryHistory = {
              timestamp: new Date().toLocaleTimeString(),
              vibration: asset.metrics.vibration,
              temperature: asset.metrics.temperature,
              pressure: asset.metrics.pressure,
            };

            // Keep only last 15 ticks to avoid memory clutter
            updated[asset.id] = [...currentHistory, freshSample].slice(-15);
          });
          return updated;
        });
        return currentAssets;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isPlaying, speed, anomalyInjections]);

  // 5. Handlers
  const handleSelectAsset = (id: string) => {
    setSelectedAssetId(id);
  };

  const handleInjectAnomaly = (type: 'vibration' | 'temperature' | 'pressure' | 'nominal') => {
    // Injecting anomaly or restoring
    setAnomalyInjections((prev) => ({
      ...prev,
      [selectedAsset.id]: type,
    }));

    if (type === 'nominal') {
      // Promptly decrease metrics and restore initial health values
      setAssets((prev) =>
        prev.map((asset) => {
          if (asset.id === selectedAsset.id) {
            return {
              ...asset,
              status: 'NORMAL',
              healthScore: 95,
              failureRisk: 4,
            };
          }
          return asset;
        })
      );
    }
  };

  const handleCreateTicket = (newTicketData: Omit<MaintenanceTicket, 'id' | 'createdAt'>) => {
    const id = `ord-${100 + Math.floor(Math.random() * 900)}`;
    const freshTicket: MaintenanceTicket = {
      ...newTicketData,
      id,
      createdAt: new Date().toISOString(),
    };

    setTickets((prev) => [...prev, freshTicket]);

    // Update target asset state to "Under maintenance"
    setAssets((prev) =>
      prev.map((asset) => {
        if (asset.id === newTicketData.assetId) {
          return {
            ...asset,
            status: 'MANUTENÇÃO',
          };
        }
        return asset;
      })
    );
  };

  const handleResolveTicket = (id: string, technicianName: string, technicianNotes: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            status_actual: 'RESOLVIDO', // guard helper
            status: 'RESOLVIDO',
            technicianName,
            technicianNotes,
            resolvedAt: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    // Completely restore physical asset metrics and set the injected condition to nominal
    const targetTicket = tickets.find((t) => t.id === id);
    if (targetTicket) {
      setAnomalyInjections((prev) => ({
        ...prev,
        [targetTicket.assetId]: 'nominal',
      }));

      setAssets((prev) =>
        prev.map((asset) => {
          if (asset.id === targetTicket.assetId) {
            // Restore everything to pristine normal levels
            const defaultAsset = INITIAL_ASSETS.find((ia) => ia.id === asset.id) || INITIAL_ASSETS[0];
            return {
              ...asset,
              status: 'NORMAL',
              healthScore: 100,
              failureRisk: 2,
              metrics: { ...defaultAsset.metrics },
            };
          }
          return asset;
        })
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="applet-root">
      
      {/* 1. Industrial Header (ArcelorMittal Branded) */}
      <header className="bg-brand-dark text-white border-b border-brand-red/30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center space-x-3.5">
            {/* ArcelorMittal styled high contrast logo block */}
            <div className="bg-brand-red p-2 rounded-lg font-display font-black text-sm tracking-tighter text-white flex items-center space-x-1.5 shadow-inner">
              <Power className="h-5.5 w-5.5 animate-spin duration-3500 stroke-2 text-white" />
              <span>AM</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-display font-black text-lg tracking-tight uppercase">
                  ArcelorMittal
                </h1>
                <span className="text-[10px] font-mono bg-brand-red text-white px-1.5 py-0.5 rounded font-bold">
                  SAMP v4.2
                </span>
              </div>
              <p className="text-[10px] text-gray-300 font-mono tracking-wider">
                SISTEMA DE ATIVOS E MANUTENÇÃO PREDITIVA
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* System Status Light */}
            <div className="hidden md:flex items-center space-x-2 bg-brand-steel/50 py-1 px-3 rounded-lg border border-gray-700/50">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-ping"></span>
              <span className="text-[10px] text-green-400 font-bold font-mono">● OPERACIONAL</span>
            </div>

            {/* Timestamps */}
            <div className="text-right font-mono text-[11px] text-gray-300">
              <span className="block text-gray-400">Terminal IoT</span>
              <span>2026-06-03 UTC</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 space-y-6">
        
        {/* Row 1: Executive Analytics Banner (DashboardStats) */}
        <section id="executive-banner" className="space-y-2">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-brand-red" />
            <h2 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-widest">
              Indicadores Estratégicos Gerais
            </h2>
          </div>
          <DashboardStats assets={assets} tickets={tickets} />
        </section>

        {/* Row 2: Diagnostics & Physics Lab Cockpit (Split Panel) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-main-grid">
          
          {/* Left Column (Asset Selector) - spans 4 levels */}
          <section className="lg:col-span-4 bg-brand-paper p-5 rounded-2xl border border-brand-border space-y-4 shadow-2xs">
            <div className="border-b border-gray-100 pb-2">
              <h3 className="font-display font-bold text-slate-900 text-sm flex items-center space-x-1.5">
                <Cpu className="h-4 w-4 text-brand-red" />
                <span>Inventário de Ativos Críticos ({assets.length})</span>
              </h3>
              <p className="text-[11px] text-gray-500">
                Selecione um ativo industrial para abrir telemetria linear e IA
              </p>
            </div>

            <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
              {assets.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  isSelected={asset.id === selectedAssetId}
                  onSelect={() => handleSelectAsset(asset.id)}
                />
              ))}
            </div>
          </section>

          {/* Middle Core Panel (Real-Time Sensor Readout & Injections) - spans 8 levels */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Selected Asset Header */}
            <div className="bg-white p-5 rounded-2xl border border-brand-border flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] bg-slate-100 text-slate-800 font-bold font-mono px-2 py-0.5 rounded border border-gray-200">
                    SETOR: {selectedAsset.sector.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-mono text-gray-400">TAG: {selectedAsset.tag}</span>
                </div>
                <h2 className="font-display font-black text-gray-900 text-lg tracking-tight mt-1">
                  {selectedAsset.name}
                </h2>
                <p className="text-xs text-gray-500 font-sans mt-0.5">
                  Aparelho Operacional: <span className="font-semibold text-gray-700">{selectedAsset.type}</span> • {selectedAsset.operationalHours} Horas Úteis
                </p>
              </div>

              <div className="flex flex-row items-center gap-4 border-t md:border-t-0 pt-3 md:pt-0 w-full md:w-auto">
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 font-mono uppercase block">Tempo de Turno</span>
                  <div className="text-sm font-semibold text-gray-800 flex items-center space-x-1 justify-end">
                    <Clock className="h-3.5 w-3.5 text-brand-orange shrink-0 animate-pulse" />
                    <span className="font-mono">100% Estável</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Gauge monitors */}
            <TelemetryGauges asset={selectedAsset} />

            {/* Sliding Timeline Chart */}
            <TelemetryTimerSeries
              history={histories[selectedAsset.id] || []}
              maxVibration={selectedAsset.thresholds.maxVibration}
              maxTemperature={selectedAsset.thresholds.maxTemperature}
            />

            {/* Simulation controls */}
            <SimulationControls
              isPlaying={isPlaying}
              onTogglePlaying={() => setIsPlaying(!isPlaying)}
              speed={speed}
              onChangeSpeed={(s) => setSpeed(s)}
              selectedAsset={selectedAsset}
              onInjectAnomaly={handleInjectAnomaly}
            />

            {/* Bottom Panel AI Diagnostic */}
            <AiDiagnosticPanel asset={selectedAsset} />
          </div>
        </div>

        {/* Row 3: Repairs & Attendance Portal (Full Width) */}
        <section id="reparos-cockpit" className="space-y-3">
          <div className="flex items-center space-x-2">
            <Hammer className="h-5 w-5 text-brand-red" />
            <h2 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-widest">
              Gestão de Ordens Acionadas e Atendidas
            </h2>
          </div>
          <MaintenanceOrders
            assets={assets}
            tickets={tickets}
            currentAsset={selectedAsset}
            onCreateTicket={handleCreateTicket}
            onResolveTicket={handleResolveTicket}
          />
        </section>
      </main>

      {/* 3. Footer */}
      <footer className="bg-brand-dark text-white border-t border-gray-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 gap-2">
          <p>© 2026 ArcelorMittal Brasil S.A. - Planta Siderúrgica Corporativa. Monitoramento de Vibração DIN ISO 10816.</p>
          <p>Laudo técnico preditivo estruturado sob motor cognitivo Google Gemini AI.</p>
        </div>
      </footer>
    </div>
  );
}
