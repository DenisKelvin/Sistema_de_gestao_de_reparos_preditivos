import { TelemetryHistory } from '../types';

interface TelemetryTimerSeriesProps {
  history: TelemetryHistory[];
  maxVibration: number;
  maxTemperature: number;
}

export default function TelemetryTimerSeries({
  history,
  maxVibration,
  maxTemperature,
}: TelemetryTimerSeriesProps) {
  if (history.length < 2) {
    return (
      <div className="h-40 flex items-center justify-center text-xs text-gray-400 bg-slate-50 border border-brand-border rounded-xl">
        Calibrando barramento IoT siderúrgico...
      </div>
    );
  }

  // Sizing configuration
  const width = 500;
  const height = 180;
  const padding = 24;

  // Max bounds for scaled graphs
  const maxVibVal = Math.max(...history.map((h) => h.vibration), maxVibration * 1.3, 8.0);
  const maxTempVal = Math.max(...history.map((h) => h.temperature), maxTemperature * 1.2, 100);

  const getCoordinates = (value: number, type: 'vib' | 'temp', index: number) => {
    const x = padding + (index / (history.length - 1)) * (width - padding * 2);
    const maxVal = type === 'vib' ? maxVibVal : maxTempVal;
    const y = height - padding - (value / maxVal) * (height - padding * 2);
    return { x, y };
  };

  // Build vibration path
  const vibPoints = history.map((h, i) => getCoordinates(h.vibration, 'vib', i));
  const vibPath = vibPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Area under path
  const vibAreaPath = vibPoints.length > 0
    ? `${vibPath} L ${vibPoints[vibPoints.length - 1].x} ${height - padding} L ${vibPoints[0].x} ${height - padding} Z`
    : '';

  // Build temperature path
  const tempPoints = history.map((h, i) => getCoordinates(h.temperature, 'temp', i));
  const tempPath = tempPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Area under temp path
  const tempAreaPath = tempPoints.length > 0
    ? `${tempPath} L ${tempPoints[tempPoints.length - 1].x} ${height - padding} L ${tempPoints[0].x} ${height - padding} Z`
    : '';

  // Get current alert coordinates helper
  const vibThresholdY = height - padding - (maxVibration / maxVibVal) * (height - padding * 2);
  const tempThresholdY = height - padding - (maxTemperature / maxTempVal) * (height - padding * 2);

  return (
    <div className="bg-white p-5 rounded-2xl border border-brand-border space-y-3" id="telemetry-chart">
      <div className="flex justify-between items-center">
        <div>
          <h4 className="font-display font-bold text-gray-950 text-sm">
            Tendência de Telemetria Linear
          </h4>
          <p className="text-[10px] text-gray-500 font-sans">
            Acompanhamento contínuo de oscilações físicas de vibração e temperatura (últimas 15 leituras)
          </p>
        </div>
        <div className="flex items-center space-x-4 text-[10px] font-mono font-semibold">
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-1 bg-brand-red rounded-full"></span>
            <span className="text-gray-600">Vibração (mm/s)</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-1 bg-brand-orange rounded-full"></span>
            <span className="text-gray-600">Temperatura (°C)</span>
          </div>
        </div>
      </div>

      <div className="relative w-full" style={{ minHeight: `${height}px` }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full"
          id="svg-telemetry-chart"
        >
          {/* Defs for gradients */}
          <defs>
            <linearGradient id="gradient-vib" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e04e26" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#e04e26" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="gradient-temp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f26f21" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#f26f21" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#f1f5f9" strokeWidth="1" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#f1f5f9" strokeWidth="1" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e2e8f0" strokeWidth="1" />

          {/* Threshold marker line for Vibraço (Dashed Red) */}
          {vibThresholdY > padding && vibThresholdY < height - padding && (
            <g>
              <line
                x1={padding}
                y1={vibThresholdY}
                x2={width - padding}
                y2={vibThresholdY}
                stroke="#fda4af"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={width - padding - 4}
                y={vibThresholdY - 4}
                fill="#e04e26"
                fontSize="7"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="end"
              >
                LIMITE VIB {maxVibration}
              </text>
            </g>
          )}

          {/* Threshold marker line for Temperatura (Dashed Orange) */}
          {tempThresholdY > padding && tempThresholdY < height - padding && (
            <g>
              <line
                x1={padding}
                y1={tempThresholdY}
                x2={width - padding}
                y2={tempThresholdY}
                stroke="#fed7aa"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={padding + 4}
                y={tempThresholdY - 4}
                fill="#f26f21"
                fontSize="7"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="start"
              >
                LIMITE TEMP {maxTemperature}°C
              </text>
            </g>
          )}

          {/* Thermic Shaded Area */}
          <path d={tempAreaPath} fill="url(#gradient-temp)" />
          {/* Vibration Shaded Area */}
          <path d={vibAreaPath} fill="url(#gradient-vib)" />

          {/* Chart lines */}
          <path
            d={tempPath}
            fill="none"
            stroke="#f26f21"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={vibPath}
            fill="none"
            stroke="#e04e26"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Dots on points */}
          {vibPoints.map((p, i) => (
            <circle
              key={`v-${i}`}
              cx={p.x}
              cy={p.y}
              r={i === vibPoints.length - 1 ? "4" : "2"}
              fill="#e04e26"
              stroke="#ffffff"
              strokeWidth={i === vibPoints.length - 1 ? "1.5" : "0.5"}
            />
          ))}

          {tempPoints.map((p, i) => (
            <circle
              key={`t-${i}`}
              cx={p.x}
              cy={p.y}
              r={i === tempPoints.length - 1 ? "4" : "2"}
              fill="#f26f21"
              stroke="#ffffff"
              strokeWidth={i === tempPoints.length - 1 ? "1.5" : "0.5"}
            />
          ))}

          {/* Baseline labels */}
          <text x={padding} y={height - 8} fill="#94a3b8" fontSize="7" fontFamily="monospace">
            PASSADO
          </text>
          <text x={width - padding} y={height - 8} fill="#e04e26" fontSize="7" fontFamily="monospace" textAnchor="end" fontWeight="bold">
            TIME_REAL (AGORA)
          </text>
        </svg>
      </div>
    </div>
  );
}
