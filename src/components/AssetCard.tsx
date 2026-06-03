import React from 'react';
import { Tag, ShieldAlert, Cpu, CheckCircle } from 'lucide-react';
import { Asset } from '../types';

interface AssetCardProps {
  key?: any;
  asset: Asset;
  isSelected: boolean;
  onSelect: () => void;
}

export default function AssetCard({ asset, isSelected, onSelect }: AssetCardProps) {
  const getStatusStyles = (status: Asset['status']) => {
    switch (status) {
      case 'NORMAL':
        return {
          bg: 'bg-[#121212] hover:bg-white/[0.03] border-neutral-800 text-neutral-200',
          badge: 'bg-green-500/10 text-green-400 border-green-500/20',
          dot: 'bg-green-500',
        };
      case 'ALERTA':
        return {
          bg: 'bg-[#121212] hover:bg-white/[0.03] border-neutral-800 text-neutral-200',
          badge: 'bg-orange-500/10 text-brand-orange border-orange-500/20',
          dot: 'bg-brand-orange',
        };
      case 'CRITICO':
        return {
          bg: 'bg-[#121212] hover:bg-white/[0.03] border-neutral-800 text-neutral-200',
          badge: 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse',
          dot: 'bg-brand-red',
        };
      case 'MANUTENÇÃO':
        return {
          bg: 'bg-[#121212] hover:bg-white/[0.03] border-neutral-800 text-neutral-200',
          badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
          dot: 'bg-blue-500',
        };
      default:
        return {
          bg: 'bg-[#121212] hover:bg-white/[0.03] border-neutral-800 text-neutral-200',
          badge: 'bg-neutral-800 text-neutral-400 border-neutral-700',
          dot: 'bg-neutral-500',
        };
    }
  };

  const styles = getStatusStyles(asset.status);

  return (
    <button
      id={`asset-card-${asset.id}`}
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'bg-neutral-900 border-brand-orange/80 ring-1 ring-brand-orange shadow-lg shadow-brand-orange/5'
          : 'bg-brand-paper hover:bg-white/[0.02] border-brand-border'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="space-y-0.5">
          <div className="flex items-center space-x-2">
            <Cpu className="h-3.5 w-3.5 text-brand-orange" />
            <span className="font-mono text-[10px] text-gray-400 font-bold tracking-wider uppercase">
              {asset.sector}
            </span>
          </div>
          <h4 className="font-display font-bold text-white text-sm tracking-tight line-clamp-1">
            {asset.name}
          </h4>
        </div>
        <span
          className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded border font-bold tracking-wider ${styles.badge}`}
        >
          {asset.status}
        </span>
      </div>

      <div className="flex items-center space-x-1 font-mono text-[10px] text-gray-300 mb-3 bg-neutral-900 py-0.5 px-2 rounded w-max border border-neutral-800">
        <Tag className="h-3 w-3 text-brand-orange" />
        <span>{asset.tag}</span>
      </div>

      {/* Progress Bars */}
      <div className="space-y-2">
        {/* Health Score */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-gray-400 font-medium">Saúde Operacional:</span>
            <span className="font-bold text-white font-mono">{asset.healthScore}%</span>
          </div>
          <div className="w-full bg-neutral-900 rounded-full h-1">
            <div
              className={`h-1 rounded-full transition-all duration-300 ${
                asset.healthScore > 80
                  ? 'bg-green-500'
                  : asset.healthScore > 50
                  ? 'bg-brand-orange'
                  : 'bg-brand-red'
              }`}
              style={{ width: `${asset.healthScore}%` }}
            ></div>
          </div>
        </div>

        {/* Failure Risk */}
        <div className="flex justify-between text-[10px] pt-1">
          <span className="text-gray-400 flex items-center space-x-1">
            {asset.failureRisk > 20 ? (
              <ShieldAlert className="h-3.5 w-3.5 text-brand-orange animate-pulse" />
            ) : (
              <CheckCircle className="h-3.5 w-3.5 text-green-500" />
            )}
            <span>Risco de Falha Preditiva:</span>
          </span>
          <span
            className={`font-semibold font-mono ${
              asset.failureRisk > 50 ? 'text-brand-red' : asset.failureRisk > 20 ? 'text-brand-orange' : 'text-green-400'
            }`}
          >
            {asset.failureRisk}%
          </span>
        </div>
      </div>
    </button>
  );
}
