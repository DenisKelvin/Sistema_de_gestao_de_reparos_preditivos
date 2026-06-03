import { Activity, Wrench, CheckCircle, Clock } from 'lucide-react';
import { Asset, MaintenanceTicket } from '../types';

interface DashboardStatsProps {
  assets: Asset[];
  tickets: MaintenanceTicket[];
}

export default function DashboardStats({ assets, tickets }: DashboardStatsProps) {
  // Calculations
  const averageHealth = Math.round(
    assets.reduce((acc, curr) => acc + curr.healthScore, 0) / assets.length
  );

  const activeTicketsCount = tickets.filter((t) => t.status === 'ABERTO').length;
  const resolvedTicketsCount = tickets.filter((t) => t.status === 'RESOLVIDO').length;
  const totalTicketsCount = tickets.length;

  const alertAssets = assets.filter((a) => a.status === 'ALERTA').length;
  const criticalAssets = assets.filter((a) => a.status === 'CRITICO').length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-container">
      {/* KPI 1: Overall Health Score */}
      <div 
        id="stat-health" 
        className="bg-brand-paper p-5 rounded-2xl shadow-sm border border-brand-border flex items-center justify-between"
      >
        <div className="space-y-1">
          <p className="text-gray-400 font-sans text-[10px] font-bold uppercase tracking-wider">
            Índice de Saúde Global
          </p>
          <div className="flex items-baseline space-x-2">
            <span className="text-4xl font-display font-black italic text-white tracking-tighter">
              {averageHealth}%
            </span>
            <span className={`text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full ${
              averageHealth > 80 ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
              averageHealth > 50 ? 'bg-orange-500/10 text-brand-orange border border-orange-500/20' : 'bg-red-500/10 text-brand-red border border-red-500/20'
            }`}>
              {averageHealth > 80 ? 'Excelente' : averageHealth > 50 ? 'Atenção' : 'Severo'}
            </span>
          </div>
          <div className="w-full bg-white/5 rounded-full h-1.5 mt-2">
            <div 
              className={`h-1.5 rounded-full transition-all duration-500 ${
                averageHealth > 80 ? 'bg-green-500' :
                averageHealth > 50 ? 'bg-brand-orange' : 'bg-brand-red'
              }`}
              style={{ width: `${averageHealth}%` }}
            ></div>
          </div>
        </div>
        <div className={`p-3 rounded-2xl ${
          averageHealth > 80 ? 'bg-green-500/10 text-green-400' : 'bg-orange-500/10 text-brand-orange'
        }`}>
          <Activity className="h-6 w-6" />
        </div>
      </div>

      {/* KPI 2: MTTR / MTBF Industry Stats */}
      <div 
        id="stat-mttr" 
        className="bg-brand-paper p-5 rounded-2xl shadow-sm border border-brand-border flex items-center justify-between"
      >
        <div className="space-y-1">
          <p className="text-gray-400 font-sans text-[10px] font-bold uppercase tracking-wider">
            MTTR & MTBF Médio
          </p>
          <div className="flex flex-col space-y-1">
            <div className="flex justify-between items-center text-sm gap-4">
              <span className="text-gray-400 font-mono text-[10px] uppercase">MTTR (Reparo):</span>
              <span className="text-white font-display font-black italic text-sm">1.8 horas</span>
            </div>
            <div className="flex justify-between items-center text-sm gap-4">
              <span className="text-gray-400 font-mono text-[10px] uppercase">MTBF (Uptime):</span>
              <span className="text-white font-display font-black italic text-sm">492 horas</span>
            </div>
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-400">
          <Clock className="h-6 w-6" />
        </div>
      </div>

      {/* KPI 3: Triggered Repairs (Reparos Acionados) */}
      <div 
        id="stat-triggered" 
        className="bg-brand-paper p-5 rounded-2xl shadow-sm border border-brand-border flex items-center justify-between"
      >
        <div className="space-y-1">
          <p className="text-gray-400 font-sans text-[10px] font-bold uppercase tracking-wider">
            Reparos Acionados
          </p>
          <div className="flex items-baseline space-x-2">
            <span className="text-4xl font-display font-black italic text-white tracking-tighter">
              {activeTicketsCount}
            </span>
            <span className="text-gray-400 font-mono text-[10px]">ativos / {totalTicketsCount} total</span>
          </div>
          <div className="text-[10px] uppercase font-mono text-brand-orange font-bold flex items-center space-x-1 mt-1">
            <span>{criticalAssets + alertAssets} em atenção</span>
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-brand-red/10 text-brand-red">
          <Wrench className="h-6 w-6" />
        </div>
      </div>

      {/* KPI 4: Attended Repairs (Reparos Atendidos / Solucionados) */}
      <div 
        id="stat-attended" 
        className="bg-brand-paper p-5 rounded-2xl shadow-sm border border-brand-border flex items-center justify-between"
      >
        <div className="space-y-1">
          <p className="text-gray-400 font-sans text-[10px] font-bold uppercase tracking-wider">
            Reparos Atendidos
          </p>
          <div className="flex items-baseline space-x-2">
            <span className="text-4xl font-display font-black italic text-white tracking-tighter">
              {resolvedTicketsCount}
            </span>
            <span className="text-green-400 font-mono text-[10px] font-bold uppercase">
              {totalTicketsCount > 0 ? `${Math.round((resolvedTicketsCount / totalTicketsCount) * 100)}%` : '100%'} concluídos
            </span>
          </div>
          <div className="text-[10px] uppercase font-mono text-green-400 font-bold mt-1">
            Uptime estipulado em 99.4%
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-green-500/10 text-green-400">
          <CheckCircle className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
