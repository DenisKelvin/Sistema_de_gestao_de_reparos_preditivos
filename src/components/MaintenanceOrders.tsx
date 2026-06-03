import React, { useState } from 'react';
import { Wrench, CheckCircle, Clock, AlertTriangle, User, FileText, Check, Plus } from 'lucide-react';
import { Asset, MaintenanceTicket } from '../types';

interface MaintenanceOrdersProps {
  assets: Asset[];
  tickets: MaintenanceTicket[];
  currentAsset: Asset;
  onCreateTicket: (ticket: Omit<MaintenanceTicket, 'id' | 'createdAt'>) => void;
  onResolveTicket: (id: string, technicianName: string, technicianNotes: string) => void;
}

export default function MaintenanceOrders({
  assets,
  tickets,
  currentAsset,
  onCreateTicket,
  onResolveTicket,
}: MaintenanceOrdersProps) {
  // Tabs for the reports of repairs
  const [activeTab, setActiveTab] = useState<'TODOS' | 'ABERTO' | 'RESOLVIDO'>('TODOS');

  // Input states for creating a new ticket
  const [operatorNotes, setOperatorNotes] = useState('');
  const [priority, setPriority] = useState<'ALTA' | 'MÉDIA' | 'BAIXA'>('MÉDIA');
  const [operatorName, setOperatorName] = useState('Mariana Silveira (Sala de Controle)');
  const [isCreating, setIsCreating] = useState(false);

  // States for resolving/attending an active ticket
  const [resolvingTicketId, setResolvingTicketId] = useState<string | null>(null);
  const [technicianName, setTechnicianName] = useState('Eng. Claudio Borges (Especialista)');
  const [technicianNotes, setTechnicianNotes] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!operatorNotes.trim()) return;

    onCreateTicket({
      assetId: currentAsset.id,
      assetName: currentAsset.name,
      status: 'ABERTO',
      priority,
      operatorNotes,
      operatorName,
      type: currentAsset.status === 'CRITICO' ? 'CORRETIVO' : 'PREVENTIVO',
    });

    setOperatorNotes('');
    setIsCreating(false);
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvingTicketId && technicianNotes.trim() && technicianName.trim()) {
      onResolveTicket(resolvingTicketId, technicianName, technicianNotes);
      setResolvingTicketId(null);
      setTechnicianNotes('');
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (activeTab === 'ABERTO') return t.status === 'ABERTO';
    if (activeTab === 'RESOLVIDO') return t.status === 'RESOLVIDO';
    return true;
  });

  const getPriorityBadge = (prio: MaintenanceTicket['priority']) => {
    switch (prio) {
      case 'ALTA':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'MÉDIA':
        return 'bg-orange-500/10 text-brand-orange border-orange-500/20';
      default:
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="maintenance-management-root">
      {/* Column 1: Operator Trigger Button & Interactive Form */}
      <div 
        id="trigger-order-section" 
        className="bg-brand-paper p-5 rounded-2xl border border-brand-border h-max space-y-4"
      >
        <div className="border-b border-brand-border pb-3">
          <h3 className="font-display font-black text-white text-base flex items-center space-x-2 uppercase italic tracking-tight">
            <Wrench className="h-5 w-5 text-brand-orange" />
            <span>Acionamento Técnico de Campo</span>
          </h3>
          <p className="text-xs text-gray-400 font-sans">
            Comando rápido do operador para solicitar equipe presencial de reparo
          </p>
        </div>

        {/* Selected asset state view */}
        <div className="p-3.5 bg-neutral-900 rounded-xl border border-brand-border space-y-1">
          <p className="text-[9px] uppercase font-mono font-bold text-gray-400">Ativo Alvo Selecionado</p>
          <p className="font-sans font-bold text-white text-xs">{currentAsset.name}</p>
          <div className="flex justify-between items-center pt-2 text-[10px] font-mono">
            <span className="text-gray-400">Status Atual:</span>
            <span className={`font-bold uppercase ${
              currentAsset.status === 'CRITICO' ? 'text-brand-red animate-pulse' :
              currentAsset.status === 'ALERTA' ? 'text-brand-orange' : 'text-green-400'
            }`}>
              {currentAsset.status}
            </span>
          </div>
        </div>

        {!isCreating ? (
          <button
            id="open-repair-form"
            onClick={() => setIsCreating(true)}
            className="w-full py-4 bg-brand-orange text-black font-black font-mono text-xs flex items-center justify-between px-6 hover:bg-white transition-all cursor-pointer uppercase italic tracking-tighter"
          >
            <span>👉 SOLICITAR REPARO IMEDIATO</span>
            <span>🚨</span>
          </button>
        ) : (
          <form onSubmit={handleCreateSubmit} className="space-y-3 pt-2" id="new-ticket-form">
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase font-bold text-gray-400 block">
                Nome do Operador (Solicitante)
              </label>
              <input
                type="text"
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-neutral-900 border border-brand-border text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-orange"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase font-bold text-gray-400 block">
                Gravidade do Chamado
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full text-xs p-2.5 bg-neutral-900 border border-brand-border text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-orange"
              >
                <option value="ALTA">🚨 ALTA (Risco de Parada Industrial)</option>
                <option value="MÉDIA">⚠️ MÉDIA (Anomalias Moderadas)</option>
                <option value="BAIXA">🔧 BAIXA (Inspeção Preventiva Comum)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase font-bold text-gray-400 block">
                Notas do Operador / Anomalias de Campo
              </label>
              <textarea
                value={operatorNotes}
                onChange={(e) => setOperatorNotes(e.target.value)}
                placeholder="Exemplo: Vibração ressonante sentida na base estrutural ao atingir pico rototório. Ruído metálico anormal nas engrenagens."
                rows={3}
                required
                className="w-full text-xs p-2.5 bg-neutral-900 border border-brand-border text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-orange leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="py-2.5 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-gray-200 text-xs font-semibold cursor-pointer text-center"
              >
                Cancelar
              </button>
              <button
                id="submit-repair"
                type="submit"
                className="py-2.5 px-3 rounded-lg bg-brand-orange hover:bg-white text-black text-xs font-black uppercase italic tracking-tighter shadow-sm cursor-pointer text-center"
              >
                Registrar Ordem
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Column 2 & 3: Interactive Dashboard Reports & Closing Portal */}
      <div 
        id="reports-section" 
        className="bg-brand-paper p-5 rounded-2xl border border-brand-border lg:col-span-2 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-brand-border pb-3">
          <div>
            <h3 className="font-display font-black text-white text-base flex items-center space-x-2 uppercase italic tracking-tight">
              <FileText className="h-5 w-5 text-brand-orange" />
              <span>Relatórios de Reparos Siderúrgicos</span>
            </h3>
            <p className="text-xs text-gray-400 font-sans">
              Auditoria de ordens corretivas e preventivas acionadas x atendidas
            </p>
          </div>

          {/* Filtering Tabs */}
          <div className="flex border border-brand-border rounded-lg p-0.5 bg-neutral-950 text-[10px] font-mono font-bold self-start sm:self-center">
            {(['TODOS', 'ABERTO', 'RESOLVIDO'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded cursor-pointer uppercase ${
                  activeTab === tab
                    ? 'bg-brand-orange text-black font-extrabold shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab === 'TODOS' ? 'Todos' : tab === 'ABERTO' ? 'Acionados' : 'Atendidos'}
              </button>
            ))}
          </div>
        </div>

        {/* Resolving interactive sub-form (Inline technicians drawer) */}
        {resolvingTicketId && (
          <div className="p-4 bg-orange-500/5 border border-brand-orange/30 rounded-xl space-y-3 animate-fade-in" id="resolution-portal">
            <div className="flex justify-between items-center">
              <h4 className="font-display font-bold text-brand-orange text-xs uppercase tracking-wider block">
                Atendimento Integrado de Campo
              </h4>
              <button 
                onClick={() => setResolvingTicketId(null)}
                className="text-[9px] text-gray-400 hover:text-white border border-brand-border rounded px-1.5 py-0.5 cursor-pointer uppercase font-mono"
              >
                Fechar
              </button>
            </div>
            <form onSubmit={handleResolveSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-mono text-[9px] uppercase font-bold text-gray-400 block">Técnico Mecânico Responsável</label>
                <input
                  type="text"
                  required
                  value={technicianName}
                  onChange={(e) => setTechnicianName(e.target.value)}
                  className="w-full p-2.5 bg-neutral-900 border border-brand-border text-white rounded-lg focus:outline-none"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="font-mono text-[9px] uppercase font-bold text-gray-400 block">Ações Corretivas Executadas (Laudo Técnico)</label>
                <textarea
                  required
                  value={technicianNotes}
                  onChange={(e) => setTechnicianNotes(e.target.value)}
                  placeholder="Relatório de Atendimento: Realizado balanceamento estático do rotor, limpeza das dutagens e troca dos roletes sob vibração acentuada..."
                  className="w-full p-2.5 bg-neutral-900 border border-brand-border text-white rounded-lg focus:outline-none"
                  rows={2}
                />
              </div>

              <div className="md:col-span-2 flex justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setResolvingTicketId(null)}
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 font-semibold cursor-pointer text-gray-300"
                >
                  Cancelar
                </button>
                <button
                  id="confirm-repair-resolved"
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-brand-orange hover:bg-white text-black font-black uppercase italic tracking-tighter cursor-pointer flex items-center space-x-1"
                >
                  <Check className="h-4 w-4" />
                  <span>Confirmar Atendimento</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tickets Feed */}
        <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1" id="tickets-feed-container">
          {filteredTickets.length === 0 ? (
            <div className="py-12 text-center text-gray-400 space-y-2 text-xs">
              <FileText className="h-8 w-8 mx-auto stroke-1" />
              <p>Não há ordens de manutenção neste filtro.</p>
            </div>
          ) : (
            filteredTickets.slice().reverse().map((ticket) => (
              <div
                key={ticket.id}
                id={`ticket-card-${ticket.id}`}
                className={`p-4 rounded-xl border transition-all ${
                  ticket.status === 'ABERTO'
                    ? 'bg-orange-500/[0.03] border-orange-500/20 hover:bg-orange-500/[0.05]'
                    : 'bg-neutral-900/40 border-neutral-800 hover:bg-[#151515]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getPriorityBadge(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                    <span className="font-mono text-[10px] text-gray-400 font-semibold">
                      ID: #{ticket.id.toUpperCase().substring(0, 6)}
                    </span>
                    <span className="text-gray-600">•</span>
                    <span className="text-[10px] font-mono text-gray-400">
                      {new Date(ticket.createdAt).toLocaleTimeString()} {new Date(ticket.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border self-start sm:self-auto ${
                    ticket.status === 'ABERTO' ? 'bg-amber-500/10 text-brand-orange border-amber-500/20' : 'bg-green-500/10 text-green-400 border-green-500/20'
                  }`}>
                    {ticket.status === 'ABERTO' ? '🔴 ACIONADO' : '🟢 ATENDIDO'}
                  </span>
                </div>

                <div className="space-y-2">
                  <div>
                    <h5 className="font-display font-bold text-xs text-white block">
                      {ticket.assetName}
                    </h5>
                    <p className="text-xs text-gray-300 mt-1 bg-neutral-950 p-2.5 rounded-lg border border-neutral-800 leading-relaxed font-sans">
                      <span className="font-semibold text-brand-orange font-mono text-[9px] uppercase block mb-0.5">Operador ({ticket.operatorName}):</span>
                      {ticket.operatorNotes}
                    </p>
                  </div>

                  {ticket.status === 'RESOLVIDO' && ticket.technicianNotes && (
                    <div className="p-2.5 bg-green-500/[0.02] border border-green-500/20 rounded-lg text-xs font-sans leading-relaxed text-gray-300 space-y-1 animate-fade-in">
                      <span className="font-semibold text-green-400 font-mono text-[9px] uppercase block">
                        Laudo Técnico ({ticket.technicianName}) - Resolvido às {ticket.resolvedAt ? new Date(ticket.resolvedAt).toLocaleTimeString() : ''}:
                      </span>
                      <p>{ticket.technicianNotes}</p>
                    </div>
                  )}

                  {ticket.status === 'ABERTO' && !resolvingTicketId && (
                    <div className="flex justify-end pt-1">
                      <button
                        id={`btn-attend-ticket-${ticket.id}`}
                        onClick={() => {
                          setResolvingTicketId(ticket.id);
                          setTechnicianNotes(`Substituição preventiva de eixos mecânicos no ${ticket.assetName}, seguido de lubrificação de alta temperatura e lubrificação por graxa de base sulfonato de cálcio. Parâmetros físicos estabilizados em faixa segura.`);
                        }}
                        className="py-1.5 px-3 rounded-lg bg-green-500 hover:bg-green-600 text-black font-bold text-[11px] flex items-center space-x-1 cursor-pointer"
                      >
                        <Wrench className="h-3 w-3" />
                        <span>Mandar Técnico (Atender)</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
