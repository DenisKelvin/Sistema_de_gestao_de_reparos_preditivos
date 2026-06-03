export type AssetStatus = 'NORMAL' | 'ALERTA' | 'CRITICO' | 'MANUTENÇÃO';

export interface SensorValues {
  vibration: number; // in mm/s
  temperature: number; // in °C
  pressure: number; // in bar
  current: number; // in A
}

export interface SensorThresholds {
  maxVibration: number;
  maxTemperature: number;
  maxPressure: number;
  minPressure: number;
}

export interface Asset {
  id: string;
  name: string;
  tag: string;
  sector: string;
  type: string;
  status: AssetStatus;
  metrics: SensorValues;
  thresholds: SensorThresholds;
  healthScore: number; // 0 to 100 %
  lastMaintenance: string;
  operationalHours: number;
  failureRisk: number; // calculated % of failure probability
}

export type TicketStatus = 'ABERTO' | 'RESOLVIDO';

export interface MaintenanceTicket {
  id: string;
  assetId: string;
  assetName: string;
  status: TicketStatus;
  priority: 'ALTA' | 'MÉDIA' | 'BAIXA';
  operatorNotes: string;
  technicianNotes?: string;
  createdAt: string;
  resolvedAt?: string;
  operatorName: string;
  technicianName?: string;
  type: 'CORRETIVO' | 'PREVENTIVO' | 'PREDITIVO_IA';
}

export interface TelemetryHistory {
  timestamp: string;
  vibration: number;
  temperature: number;
  pressure: number;
}

export interface AIDiagnosticReport {
  assetId: string;
  assetName: string;
  riskLevel: 'BAIXO' | 'MODERADO' | 'CRÍTICO';
  estimatedTimeToFailure: string;
  probableCause: string;
  recommendations: string[];
  diagnosedAt: string;
}
