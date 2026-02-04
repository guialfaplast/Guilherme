
import React from 'react';
import { OrderFormData, OrderStatus } from '../types';
import { X, Calendar, User, UserCheck, PackageCheck, Send, History, Info, Settings, Layout, DollarSign, AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface OrderDetailsModalProps {
  order: OrderFormData;
  onClose: () => void;
  onEdit: (order: OrderFormData) => void;
}

export const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({ order, onClose, onEdit }) => {
  const DataRow = ({ label, value, noTruncate = false }: { label: string, value?: string | number, noTruncate?: boolean }) => (
    <div className="py-2 border-b border-slate-100 last:border-0">
      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className={`text-sm font-bold text-slate-800 uppercase ${noTruncate ? 'whitespace-pre-wrap' : 'truncate'}`}>
        {value || '---'}
      </p>
    </div>
  );

  const Step = ({ label, name, date, icon: Icon, color }: { label: string, name?: string, date?: string, icon: any, color: string }) => {
    if (!name) return null;
    return (
      <div className="flex gap-4 items-start relative pb-6">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${color} shadow-lg shrink-0 z-10`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{label}</p>
          <p className="text-lg font-black text-slate-900 uppercase tracking-tighter leading-tight">{name}</p>
          <p className="text-xs font-mono font-bold text-slate-500 mt-1">{date}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-800/20">
        <div className="px-8 py-6 bg-slate-900 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tighter">{order.item}</h2>
              <p className="text-slate-400 text-[10px] font-bold tracking-widest uppercase">Protocolo Sincronizado: {order.id}</p>
            </div>
            {order.isPaused && (
              <div className="bg-amber-500 text-slate-900 px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg animate-pulse">
                <AlertTriangle className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-widest">PEDIDO SUSPENSO</span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-6 h-6" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          {/* Alerta de Pausa */}
          {order.isPaused && order.pauseReason && (
            <section className="bg-amber-50 border-2 border-amber-400 p-6 rounded-2xl shadow-inner">
               <h3 className="text-[11px] font-black text-amber-600 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                 <AlertTriangle className="w-4 h-4" /> JUSTIFICATIVA DA PAUSA (URGENTE)
               </h3>
               <p className="text-lg font-black text-amber-900 uppercase italic tracking-tight">"{order.pauseReason}"</p>
            </section>
          )}

          {/* Workflow Status */}
          <section className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
              <History className="w-4 h-4" /> Histórico de Ações (Sincronizado)
            </h3>
            <div className="relative pl-5">
              <div className="absolute left-[39px] top-0 bottom-10 w-0.5 bg-slate-200"></div>
              <div className="space-y-2">
                <Step label="Solicitado por" name={order.solicitadoPor} date={order.solicitadoEm} icon={Calendar} color="bg-amber-500" />
                <Step label="Pronto por" name={order.prontoPor} date={order.prontoEm} icon={PackageCheck} color="bg-blue-600" />
                <Step label="Despachado por" name={order.enviadoPor} date={order.enviadoEm} icon={Send} color="bg-[#2D5A42]" />
              </div>
            </div>
          </section>

          {/* All Technical Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="space-y-4">
               <h3 className="text-[11px] font-black text-[#2D5A42] uppercase tracking-[0.2em] flex items-center gap-2 border-b border-[#2D5A42]/10 pb-2">
                 <User className="w-4 h-4" /> Cadastro e Identificação
               </h3>
               <div className="grid grid-cols-2 gap-x-4">
                 <DataRow label="Cliente" value={order.cliente} />
                 <DataRow label="Vendedor" value={order.vendedor} />
                 <DataRow label="Fabricante" value={order.fabricante} />
                 <DataRow label="Contato" value={order.contato} />
                 <DataRow label="Telefone" value={order.telefone} />
                 <DataRow label="Data" value={order.data} />
               </div>
            </section>

            <section className="space-y-4">
               <h3 className="text-[11px] font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2 border-b border-blue-100 pb-2">
                 <Layout className="w-4 h-4" /> Dados do Layout
               </h3>
               <div className="grid grid-cols-2 gap-x-4">
                 <DataRow label="Medida Saco" value={order.medidaSaco} />
                 <DataRow label="Medida Arte" value={order.medidaArte} />
                 <DataRow label="Pigmento" value={order.pigmento} />
                 <DataRow label="Tipo Arte" value={order.tipoArte} />
                 <DataRow label="Peso Líquido" value={order.pesoLiquido} />
                 <DataRow label="Peso Embalagem" value={order.pesoEmbalagem} />
                 <DataRow label="Validade" value={order.validade} />
                 <DataRow label="Cód. Barras" value={order.codigoBarras} />
               </div>
            </section>

            <section className="space-y-4">
               <h3 className="text-[11px] font-black text-slate-600 uppercase tracking-[0.2em] flex items-center gap-2 border-b border-slate-200 pb-2">
                 <Settings className="w-4 h-4" /> Máquina e Cyrel
               </h3>
               <div className="grid grid-cols-2 gap-x-4">
                 <DataRow label="Cilindro" value={order.cilindro} />
                 <DataRow label="Lineatura" value={order.lineatura} />
                 <DataRow label="Nº Repetições" value={order.repeticoes} />
                 <DataRow label="Nº Pistas" value={order.numPistas} />
                 <DataRow label="Máquina" value={order.maquina} />
                 <DataRow label="Espessura Cyrel" value={order.espessuraCyrel} />
                 <DataRow label="Tipo Impressão" value={order.tipoImpressao} />
                 <DataRow label="Tipo Bobina" value={order.bobina} />
                 <DataRow label="Local Saída" value={order.localSaida} noTruncate />
               </div>
            </section>

            <section className="space-y-4">
               <h3 className="text-[11px] font-black text-amber-600 uppercase tracking-[0.2em] flex items-center gap-2 border-b border-amber-100 pb-2">
                 <DollarSign className="w-4 h-4" /> Aprovação e Custos
               </h3>
               <div className="grid grid-cols-2 gap-x-4">
                 <DataRow label="Aprovado por" value={order.aprovadoResp} />
                 <DataRow label="Data Aprovação" value={order.aprovadoEm} />
                 <div className="col-span-2 bg-amber-50 p-3 rounded-xl mt-2">
                    <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest">DADOS DE FATURAMENTO</p>
                    <p className="text-sm font-black text-amber-900">{order.precoCyrel || '---'}</p>
                 </div>
               </div>
            </section>
          </div>

          <section className="bg-slate-900 p-6 rounded-2xl text-white">
             <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Observações Adicionais</h3>
             <p className="text-sm font-medium italic opacity-90">{order.observacao || 'Nenhuma observação informada.'}</p>
          </section>
        </div>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
          <Button variant="outline" onClick={onClose} className="uppercase font-black text-[10px] tracking-widest">Fechar</Button>
          <Button variant="primary" onClick={() => onEdit(order)} className="uppercase font-black text-[10px] tracking-widest">Editar Pedido</Button>
        </div>
      </div>
    </div>
  );
};
