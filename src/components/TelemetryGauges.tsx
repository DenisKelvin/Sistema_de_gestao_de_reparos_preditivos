import { Activity, Flame, Gauge, Zap } from 'lucide-react';
import { Asset } from '../types';

interface TelemetryGaugesProps {
  asset: Asset;
}

export default function TelemetryGauges({ asset }: TelemetryGaugesProps) {
  const { metrics, thresholds } = asset;

  // Determine alert states
  const isVibrationHigh = metrics.vibration >= thresholds.maxVibration;
  const isVibrationWarning = metrics.vibration >= thresholds.maxVibration * 0.8 && !isVibrationHigh;

  const isTemperatureHigh = metrics.temperature >= thresholds.maxTemperature;
  const isTemperatureWarning = metrics.temperature >= thresholds.maxTemperature * 0.8 && !isTemperatureHigh;

  const isPressureAnomaly = metrics.pressure >= thresholds.maxPressure || metrics.pressure <= thresholds.minPressure;
  const isPressureWarning = (metrics.pressure >= thresholds.maxPressure * 0.85 || metrics.pressure <= thresholds.minPressure * 1.15) && !isPressureAnomaly;

  const getSirenClass = (isCritical: boolean, isWarning: boolean) => {
    if (isCritical) return 'border-red-500/40 bg-red-950/20 text-red-400 ring-1 ring-red-500/20 shadow-lg shadow-red-500/5 animate-pulse';
    if (isWarning) return 'border-orange-500/40 bg-orange-950/15 text-brand-orange ring-1 ring-orange-500/10';
    return 'border-brand-border bg-brand-paper text-white';
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="telemetry-gauges-container">
      {/* Gauge 1: Vibration */}
      <div 
        id="gauge-vibration" 
        className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${getSirenClass(isVibrationHigh, isVibrationWarning)}`}
      >
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider opacity-75">Vibração</span>
          <Activity className={`h-4 w-4 ${isVibrationHigh ? 'animate-bounce text-brand-red' : 'text-gray-400'}`} />
        </div>
        <div className="my-2">
          <div className="text-3xl font-mono font-black italic tracking-tighter">
            {metrics.vibration.toFixed(2)} <span className="text-xs font-sans font-medium">mm/s</span>
          </div>
          <span className="text-[9px] font-mono opacity-60">Limite ISO: {thresholds.maxVibration} mm/s</span>
        </div>
        <div className="w-full bg-white/5 rounded-full h-1.5 mt-1 overflow-hidden">
          <div 
            className={`h-1.5 rounded-full transition-all duration-300 ${isVibrationHigh ? 'bg-brand-red' : isVibrationWarning ? 'bg-brand-orange' : 'bg-green-500'}`}
            style={{ width: `${Math.min((metrics.vibration / (thresholds.maxVibration * 1.3)) * 100, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Gauge 2: Temperature */}
      <div 
        id="gauge-temperature" 
        className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${getSirenClass(isTemperatureHigh, isTemperatureWarning)}`}
      >
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider opacity-75">Temperatura</span>
          <Flame className={`h-4 w-4 ${isTemperatureHigh ? 'animate-pulse text-brand-red' : 'text-gray-400'}`} />
        </div>
        <div className="my-2">
          <div className="text-3xl font-mono font-black italic tracking-tighter">
            {metrics.temperature.toFixed(1)} <span className="text-xs font-sans font-medium">°C</span>
          </div>
          <span className="text-[9px] font-mono opacity-60">Limite Max: {thresholds.maxTemperature}°C</span>
        </div>
        <div className="w-full bg-white/5 rounded-full h-1.5 mt-1 overflow-hidden">
          <div 
            className={`h-1.5 rounded-full transition-all duration-300 ${isTemperatureHigh ? 'bg-brand-red' : isTemperatureWarning ? 'bg-brand-orange' : 'bg-green-500'}`}
            style={{ width: `${Math.min((metrics.temperature / (thresholds.maxTemperature * 1.2)) * 100, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Gauge 3: Pressure */}
      <div 
        id="gauge-pressure" 
        className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${getSirenClass(isPressureAnomaly, isPressureWarning)}`}
      >
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider opacity-75">Pressão</span>
          <Gauge className="h-4 w-4 text-gray-400" />
        </div>
        <div className="my-2">
          <div className="text-3xl font-mono font-black italic tracking-tighter">
            {metrics.pressure.toFixed(1)} <span className="text-xs font-sans font-medium">bar</span>
          </div>
          <span className="text-[9px] font-mono opacity-60">Faixa: {thresholds.minPressure} - {thresholds.maxPressure} bar</span>
        </div>
        <div className="w-full bg-white/5 rounded-full h-1.5 mt-1 overflow-hidden">
          <div 
            className={`h-1.5 rounded-full transition-all duration-300 ${isPressureAnomaly ? 'bg-brand-red' : isPressureWarning ? 'bg-brand-orange' : 'bg-green-500'}`}
            style={{ width: `${Math.min((metrics.pressure / (thresholds.maxPressure * 1.3)) * 100, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Gauge 4: Electric Current */}
      <div 
        id="gauge-current" 
        className="p-4 rounded-2xl border border-brand-border bg-brand-paper text-white flex flex-col justify-between"
      >
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider opacity-75">Corrente Carga</span>
          <Zap className="h-4 w-4 text-yellow-500" />
        </div>
        <div className="my-2">
          <div className="text-3xl font-mono font-black italic tracking-tighter">
            {metrics.current.toFixed(0)} <span className="text-xs font-sans font-medium">A</span>
          </div>
          <span className="text-[9px] font-mono text-gray-400">Consumo Operacional</span>
        </div>
        <div className="w-full bg-white/5 rounded-full h-1.5 mt-1 overflow-hidden">
          <div 
            className="h-1.5 rounded-full bg-yellow-500 transition-all duration-300"
            style={{ width: `${Math.min((metrics.current / 600) * 100, 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}
