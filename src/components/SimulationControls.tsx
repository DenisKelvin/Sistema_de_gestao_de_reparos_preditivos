import { Play, Pause, Activity, Flame, Gauge, CheckSquare, FastForward } from 'lucide-react';
import { Asset } from '../types';

interface SimulationControlsProps {
  isPlaying: boolean;
  onTogglePlaying: () => void;
  speed: number;
  onChangeSpeed: (speed: number) => void;
  selectedAsset: Asset;
  onInjectAnomaly: (type: 'vibration' | 'temperature' | 'pressure' | 'nominal') => void;
}

export default function SimulationControls({
  isPlaying,
  onTogglePlaying,
  speed,
  onChangeSpeed,
  selectedAsset,
  onInjectAnomaly,
}: SimulationControlsProps) {
  return (
    <div className="bg-brand-paper p-5 rounded-2xl border border-brand-border space-y-4" id="simulation-panel">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-brand-border pb-3 gap-2">
        <div>
          <h3 className="font-display font-black text-white text-base uppercase italic tracking-tight">
            Laboratório de Simulação de Sensores
          </h3>
          <p className="text-xs text-gray-400 font-sans">
            Comande flutuações físicas para testar gatilhos inteligentes preditivos
          </p>
        </div>
        
        {/* Core Play Controls */}
        <div className="flex items-center space-x-2">
          {/* Play/Pause Button */}
          <button
            id="play-pause-btn"
            onClick={onTogglePlaying}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold font-mono uppercase tracking-wide transition-colors cursor-pointer ${
              isPlaying
                ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30'
                : 'bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/30'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Simulação Online</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Retomar Sensores</span>
              </>
            )}
          </button>

          {/* Speed Selector */}
          <div className="flex rounded-lg border border-brand-border p-0.5 bg-neutral-950 text-[10px] font-mono font-bold">
            {[1, 5, 10].map((s) => (
              <button
                key={s}
                onClick={() => onChangeSpeed(s)}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  speed === s
                    ? 'bg-brand-orange text-black font-extrabold shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
                title={`Velocidade de flutuação x${s}`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Target Asset Detail */}
      <div className="flex items-center justify-between text-xs py-2 px-3 bg-neutral-900 rounded-xl border border-brand-border">
        <span className="text-gray-400 font-medium">Injetando no Ativo:</span>
        <span className="font-mono font-bold text-brand-orange">{selectedAsset.tag}</span>
      </div>

      {/* Active Injection Toggles */}
      <div className="space-y-2">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-sans">
          Gatilhos de Anomalia nos Sensores:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Anomaly 1: Severe Vibration */}
          <button
            id="inject-vibration"
            onClick={() => onInjectAnomaly('vibration')}
            className="flex items-center space-x-2 p-2.5 rounded-xl border border-red-500/20 bg-red-950/20 hover:bg-red-950/30 text-red-400 text-xs font-bold transition-all cursor-pointer hover:shadow-xs"
          >
            <Activity className="h-4 w-4 shrink-0 text-red-400" />
            <span className="text-left leading-tight">Espigão de Vibração</span>
          </button>

          {/* Anomaly 2: Friction Overheat */}
          <button
            id="inject-temperature"
            onClick={() => onInjectAnomaly('temperature')}
            className="flex items-center space-x-2 p-2.5 rounded-xl border border-orange-500/20 bg-orange-950/20 hover:bg-orange-950/30 text-brand-orange text-xs font-bold transition-all cursor-pointer hover:shadow-xs"
          >
            <Flame className="h-4 w-4 shrink-0 text-brand-orange" />
            <span className="text-left leading-tight">Mancal em Atrito</span>
          </button>

          {/* Anomaly 3: Loss of Hydraulic Pressure */}
          <button
            id="inject-pressure"
            onClick={() => onInjectAnomaly('pressure')}
            className="flex items-center space-x-2 p-2.5 rounded-xl border border-blue-500/20 bg-blue-950/20 hover:bg-blue-950/30 text-blue-400 text-xs font-bold transition-all cursor-pointer hover:shadow-xs"
          >
            <Gauge className="h-4 w-4 shrink-0 text-blue-400" />
            <span className="text-left leading-tight">Queda Ventilação/Pressão</span>
          </button>

          {/* Restoration */}
          <button
            id="inject-nominal"
            onClick={() => onInjectAnomaly('nominal')}
            className="flex items-center space-x-2 p-2.5 rounded-xl border border-green-500/20 bg-green-950/20 hover:bg-green-950/30 text-green-400 text-xs font-bold transition-all cursor-pointer hover:shadow-xs"
          >
            <CheckSquare className="h-4 w-4 shrink-0 text-green-400" />
            <span className="text-left leading-tight">Restaurar Parâmetros</span>
          </button>
        </div>
      </div>
    </div>
  );
}
