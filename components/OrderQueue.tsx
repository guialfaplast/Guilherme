
import React, { useState } from 'react';
import { OrderFormData, OrderStatus } from '../types';
import { 
  Clock, Trash2, Edit3, Eye, Send, PackageCheck, ListChecks, History, 
  Printer, Archive, Search, X, PauseCircle, PlayCircle, AlertTriangle, 
  CheckCircle2 
} from 'lucide-react';
import { Button } from './Button';

interface OrderQueueProps {
  orders: OrderFormData[];
  onUpdateStatus: (id: string, status: OrderStatus, responsible?: string, completedAt?: string) => void;
  onEdit: (order: OrderFormData) => void;
  onDelete: (id: string) => void;
  onArchive: (id: string) => void;
  onPrint: (order: OrderFormData) => void;
  onView: (order: OrderFormData) => void;
  onTogglePause: (id: string, reason?: string) => void; 
}

export const OrderQueue: React.FC<OrderQueueProps> = ({
  orders,
  onUpdateStatus,
  onEdit,
  onDelete,
  onArchive,
  onPrint,
  onView,
  onTogglePause
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [pauseModalId, setPauseModalId] = useState<string | null>(null);
  const [pauseReasonInput, setPauseReasonInput] = useState('');

  const activeOrders = orders.filter(o => !o.archived);

  const filteredOrders = activeOrders.filter(o => {
    const term = searchTerm.toLowerCase();
    return (
      o.item.toLowerCase().includes(term) ||
      o.cliente.toLowerCase().includes(term) ||
      o.id.toLowerCase().includes(term) ||
      o.vendedor.toLowerCase().includes(term)
    );
  });

  const handleTransition = (id: string, currentStatus: OrderStatus) => {
    let nextStatus: OrderStatus;
    let promptMsg: string;

    if (currentStatus === OrderStatus.PENDING) {
      nextStatus = OrderStatus.READY;
      promptMsg = "Nome do Responsável que deixou o material PRONTO:";
    } else if (currentStatus === OrderStatus.READY) {
      nextStatus = OrderStatus.SENT_TO_CLICHERIA;
      promptMsg = "Nome do Responsável pelo ENVIO PARA CLICHERIA:";
    } else {
      return;
    }

    const name = prompt(promptMsg);
    if (name && name.trim()) {
      const now = new Date();
      const formattedDate = now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      onUpdateStatus(id, nextStatus, name.trim(), formattedDate);
    }
  };

  const confirmPause = () => {
    if (pauseModalId && pauseReasonInput.trim()) {
      onTogglePause(pauseModalId, pauseReasonInput.trim());
      setPauseModalId(null);
      setPauseReasonInput('');
    }
  };

  const getStatusBadge = (order: OrderFormData) => {
    const HistoryItem = ({ label, name, date, color, active }: { label: string, name?: string, date?: string, color: string, active: boolean }) => {
      if (!name) return null;
      return (
        <div className={`flex flex-col border-l-2 ${color} pl-2 py-1 ${active ? 'opacity-100' : 'opacity-40'}`}>
          <span className="text-[7px] font-black uppercase opacity-60 tracking-[0.1em]">{label}</span>
          <span className="text-sm font-black text-slate-800 uppercase leading-none tracking-tighter">{name}</span>
          <span className="text-[9px] font-mono font-bold text-slate-500 mt-0.5 leading-none">{date}</span>
        </div>
      );
    };

    const statusConfig = {
      [OrderStatus.PENDING]: { bg: 'bg-amber-500', text: 'PENDENTE', icon: Clock },
      [OrderStatus.READY]: { bg: 'bg-blue-600', text: 'PRONTA', icon: PackageCheck },
      [OrderStatus.SENT_TO_CLICHERIA]: { bg: 'bg-[#2D5A42]', text: 'ENVIADO P/ CLICHERIA', icon: Send },
      [OrderStatus.CANCELLED]: { bg: 'bg-red-600', text: 'CANCELADO', icon: History }
    };

    const config = statusConfig[order.status] || statusConfig[OrderStatus.PENDING];
    const Icon = config.icon;

    return (
      <div className="flex flex-col gap-2 py-1 min-w-[200px]">
        <span className={`inline-flex items-center w-fit px-3 py-1 rounded text-[10px] font-black ${config.bg} text-white uppercase tracking-widest shadow-md`}>
          <Icon className="w-3.5 h-3.5 mr-1.5" /> {config.text}
        </span>
        
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col gap-3 shadow-inner">
          <HistoryItem label="1. Solicitado por" name={order.solicitadoPor} date={order.solicitadoEm} color="border-amber-400" active={true} />
          <HistoryItem label="2. Pronto por" name={order.prontoPor} date={order.prontoEm} color="border-blue-400" active={!!order.prontoPor} />
          <HistoryItem label="3. Enviado por" name={order.enviadoPor} date={order.enviadoEm} color="border-[#4BA173]" active={!!order.enviadoPor} />
        </div>
      </div>
    );
  };

  const totalCount = filteredOrders.length;
  const counterLabel = totalCount === 1 ? 'FICHA' : 'FICHAS';

  return (
    <div className="space-y-4">
      {/* Modal de Pausa */}
      {pauseModalId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border-4 border-amber-400 overflow-hidden">
            <div className="bg-amber-400 p-6 text-slate-900 flex items-center gap-4">
              <AlertTriangle className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="text-xl font-black uppercase tracking-tighter">Suspender Saída</h3>
                <p className="text-[10px] font-bold uppercase opacity-80">Informe o motivo para a equipe de produção</p>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <textarea 
                autoFocus
                value={pauseReasonInput}
                onChange={(e) => setPauseReasonInput(e.target.value)}
                placeholder="Ex: Aguardando cilindro de reposição / Erro no cadastro / Falta de cor..."
                className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold uppercase tracking-tight focus:border-amber-400 outline-none transition-all resize-none"
              />
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 font-black text-xs uppercase" onClick={() => { setPauseModalId(null); setPauseReasonInput(''); }}>Cancelar</Button>
                <Button variant="primary" className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-900 font-black text-xs uppercase border-none" onClick={confirmPause} disabled={!pauseReasonInput.trim()}>Confirmar Pausa</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#E9F5EF] rounded-xl relative">
            <ListChecks className="w-5 h-5 text-[#2D5A42]" />
          </div>
          <div className="flex flex-col">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Fila de Produção Ativa</h3>
            <span className="text-[10px] font-black text-[#2D5A42] uppercase bg-[#E9F5EF] px-2 py-0.5 rounded-full w-fit mt-0.5">
              {totalCount} {counterLabel} EM PROCESSAMENTO
            </span>
          </div>
        </div>
        
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2D5A42] transition-colors" />
          <input 
            type="text" 
            placeholder="Pesquisar item, cliente ou vendedor..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-[#2D5A42] focus:bg-white outline-none transition-all"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 rounded-full transition-colors"
            >
              <X className="w-3 h-3 text-slate-500" />
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-3xl shadow-2xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-900 text-white">
            <tr>
              <th className="px-4 py-5 text-center text-[11px] font-black uppercase tracking-[0.2em] w-12">Nº</th>
              <th className="px-6 py-5 text-left text-[11px] font-black uppercase tracking-[0.2em]">Material / Cadastro</th>
              <th className="px-6 py-5 text-left text-[11px] font-black uppercase tracking-[0.2em]">Cliente / Vendedor</th>
              <th className="px-6 py-5 text-left text-[11px] font-black uppercase tracking-[0.2em]">Workflow & Rastreabilidade</th>
              <th className="px-6 py-5 text-right text-[11px] font-black uppercase tracking-[0.2em]">Controle</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-24 text-center">
                  <div className="flex flex-col items-center justify-center grayscale opacity-30">
                    <Search className="w-16 h-16 mb-4" />
                    <p className="text-slate-400 font-black uppercase tracking-widest">
                      {searchTerm ? 'Nenhum resultado para a busca' : 'A fila de produção está vazia'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredOrders.sort((a,b) => b.createdAt - a.createdAt).map((order, index) => (
                <tr 
                  key={order.id} 
                  className={`transition-all cursor-pointer group relative border-l-4 ${order.isPaused ? 'bg-amber-50/50 border-amber-400' : 'hover:bg-slate-50/80 border-transparent'}`} 
                  onClick={() => onView(order)}
                >
                  <td className="px-4 py-6 align-top text-center">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-black transition-colors ${order.isPaused ? 'bg-amber-400 text-white' : 'bg-slate-100 text-slate-900 group-hover:bg-[#2D5A42] group-hover:text-white'}`}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-6 py-6 align-top max-w-xs">
                    <div className={`text-base font-black transition-colors uppercase tracking-tight flex items-center gap-2 ${order.isPaused ? 'text-amber-700' : 'text-slate-900 group-hover:text-[#2D5A42]'}`}>
                      {order.item}
                      {order.isPaused && <span className="text-[8px] bg-amber-400 text-white px-2 py-0.5 rounded-full font-black animate-pulse shrink-0">PAUSADO</span>}
                    </div>
                    {order.isPaused && order.pauseReason && (
                      <div className="mt-2 bg-amber-100 border-l-4 border-amber-500 px-3 py-2 rounded-r shadow-sm flex items-start gap-2">
                        <AlertTriangle className="w-3 h-3 text-amber-600 mt-0.5 shrink-0" />
                        <p className="text-[10px] font-black text-amber-900 uppercase tracking-tighter italic leading-tight">
                          Motivo: {order.pauseReason}
                        </p>
                      </div>
                    )}
                    <div className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">ID: {order.id} • Cad: {order.data}</div>
                  </td>
                  <td className="px-6 py-6 align-top">
                    <div className="text-sm font-black text-slate-800 uppercase tracking-tight">{order.cliente}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vend: {order.vendedor}</div>
                  </td>
                  <td className="px-6 py-6 align-top">
                    {getStatusBadge(order)}
                  </td>
                  <td className="px-6 py-6 text-right space-x-1 align-top" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1 flex-wrap max-w-[260px] ml-auto">
                      
                      <button 
                        onClick={() => {
                          if (order.isPaused) {
                            onTogglePause(order.id);
                          } else {
                            setPauseModalId(order.id);
                          }
                        }} 
                        className={`p-2 rounded-xl transition-all shadow-sm border ${order.isPaused ? 'text-white bg-amber-500 border-amber-600 scale-110 shadow-amber-200' : 'text-amber-500 bg-amber-50 hover:bg-amber-100 border-amber-100'}`} 
                        title={order.isPaused ? `Motivo: ${order.pauseReason} (Clique para retomar)` : "Suspender Produção"}
                      >
                        {order.isPaused ? <PlayCircle className="w-5 h-5" /> : <PauseCircle className="w-5 h-5" />}
                      </button>

                      <button onClick={() => onView(order)} className="p-2 text-slate-400 hover:text-[#2D5A42] bg-white hover:bg-slate-100 border border-slate-100 rounded-xl transition-all shadow-sm" title="Ver Detalhes"><Eye className="w-5 h-5" /></button>
                      
                      <button onClick={() => onPrint(order)} className="p-2 text-[#2D5A42] bg-[#E9F5EF] hover:bg-[#2D5A42] hover:text-white border border-[#2D5A42]/20 rounded-xl transition-all shadow-sm" title="Baixar PDF / Imprimir"><Printer className="w-5 h-5" /></button>

                      <button onClick={() => onEdit(order)} className="p-2 text-slate-400 hover:text-[#2D5A42] bg-white hover:bg-slate-100 border border-slate-100 rounded-xl transition-all shadow-sm" title="Editar Pedido"><Edit3 className="w-5 h-5" /></button>
                      
                      {order.status === OrderStatus.PENDING && (
                        <button onClick={() => handleTransition(order.id, order.status)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-xl border-2 border-blue-200 shadow-md transition-all scale-105" title="MARCAR COMO PRONTA"><PackageCheck className="w-5 h-5" /></button>
                      )}
                      
                      {order.status === OrderStatus.READY && (
                        <button onClick={() => handleTransition(order.id, order.status)} className="p-2 text-[#2D5A42] bg-[#E9F5EF] hover:bg-[#2D5A42] hover:text-white rounded-xl border-2 border-[#2D5A42]/30 shadow-md transition-all scale-105" title="ENVIAR PARA CLICHERIA"><Send className="w-5 h-5" /></button>
                      )}

                      <button onClick={() => onArchive(order.id)} className="p-2 text-amber-600 hover:text-white bg-white hover:bg-amber-500 border border-amber-100 rounded-xl transition-all" title="Arquivar no Drive"><Archive className="w-5 h-5" /></button>
                      
                      <button onClick={() => onDelete(order.id)} className="p-2 text-slate-300 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-100 rounded-xl transition-all" title="Excluir"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
