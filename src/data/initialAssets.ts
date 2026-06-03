import { Asset } from '../types';

export const INITIAL_ASSETS: Asset[] = [
  {
    id: 'hsm-f1',
    name: 'Laminador de Tiras a Quente (HSM-F1)',
    tag: 'LTQ-02-LAM-01',
    sector: 'Laminação a Quente',
    type: 'Cadeira Rotativa de Torque Severo',
    status: 'NORMAL',
    metrics: {
      vibration: 2.8, // mm/s
      temperature: 58.5, // °C
      pressure: 12.4, // bar
      current: 310.0, // A
    },
    thresholds: {
      maxVibration: 5.8,
      maxTemperature: 80.0,
      maxPressure: 16.0,
      minPressure: 8.0,
    },
    healthScore: 94,
    lastMaintenance: '2026-05-18',
    operationalHours: 4210,
    failureRisk: 6,
  },
  {
    id: 'af3-so-02',
    name: 'Turbosoprador Axial do Alto-Forno 3',
    tag: 'AF3-SOB-AXIAL-02',
    sector: 'Redução / Gusa',
    type: 'Turbomáquina de Fluxo Axial Continua',
    status: 'ALERTA',
    metrics: {
      vibration: 5.2, // mm/s - Near threshold!
      temperature: 81.2, // °C - Elevated!
      pressure: 14.8, // bar
      current: 420.0, // A
    },
    thresholds: {
      maxVibration: 6.0,
      maxTemperature: 85.0,
      maxPressure: 18.0,
      minPressure: 6.0,
    },
    healthScore: 68,
    lastMaintenance: '2026-04-10',
    operationalHours: 8940,
    failureRisk: 35,
  },
  {
    id: 'sop-ld1',
    name: 'Injetor de Oxigênio do Conversor LD1',
    tag: 'ACI-LD1-SOP-OX',
    sector: 'Aciaria',
    type: 'Lança Pneumática Refrigerada',
    status: 'CRITICO',
    metrics: {
      vibration: 6.8, // mm/s - Critical!
      temperature: 88.0, // °C - High Critical!
      pressure: 4.5, // bar - Low pressure!
      current: 195.0, // A
    },
    thresholds: {
      maxVibration: 5.5,
      maxTemperature: 78.0,
      maxPressure: 15.0,
      minPressure: 8.0,
    },
    healthScore: 24,
    lastMaintenance: '2026-05-24',
    operationalHours: 1240,
    failureRisk: 88,
  },
  {
    id: 'pr-s-04',
    name: 'Ponte Rolante de Panela (Siderurgia 4)',
    tag: 'LOG-PTS-LA-04',
    sector: 'Logística / Aciaria',
    type: 'Sistema de Tração e Içamento Pesado',
    status: 'NORMAL',
    metrics: {
      vibration: 1.8, // mm/s
      temperature: 42.1, // °C
      pressure: 10.2, // bar
      current: 180.0, // A
    },
    thresholds: {
      maxVibration: 4.8,
      maxTemperature: 75.0,
      maxPressure: 14.0,
      minPressure: 5.0,
    },
    healthScore: 98,
    lastMaintenance: '2026-05-02',
    operationalHours: 5120,
    failureRisk: 2,
  },
  {
    id: 'b-cr-12',
    name: 'Bomba de Água de Resfriamento de Emergência',
    tag: 'UTI-PMP-RESF-12',
    sector: 'Utilidades',
    type: 'Conjunto Motobomba Centrífuga',
    status: 'NORMAL',
    metrics: {
      vibration: 2.1, // mm/s
      temperature: 45.8, // °C
      pressure: 9.8, // bar
      current: 240.0, // A
    },
    thresholds: {
      maxVibration: 4.5,
      maxTemperature: 75.0,
      maxPressure: 12.0,
      minPressure: 5.0,
    },
    healthScore: 95,
    lastMaintenance: '2026-05-12',
    operationalHours: 3200,
    failureRisk: 4,
  },
];
