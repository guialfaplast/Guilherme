
import React, { useState } from 'react';
import { OrderFormData } from '../types';
import { Folder, FileText, Search, HardDrive, Download, ChevronRight, Filter, ArrowLeft, Trash2, RotateCcw, Clock } from 'lucide-react';
import { Button } from './Button';

interface OrderDriveProps {
  orders: OrderFormData[];
  onView: (order: OrderFormData) => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
}

export const OrderDrive: React.FC<OrderDriveProps> = ({ orders, onView, onRestore, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<string | null>(null);

  // Agrupa por clientes para criar "Pastas"
  const clients = Array.from(new Set(orders.map(o => o.cliente))).sort();
  
  const filteredOrders = orders.filter(o => {
    const matchesSearch = 
      o.cliente.toLowerCase().includes(searchTerm.toLowerCase()) || 
      o.item.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClient = selectedClient ? o.cliente === selectedClient : true;
    return matchesSearch && matchesClient;
  });

  const downloadBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(orders, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `BACKUP_ALFAFLOW_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter flex items-center gap-2">
            <HardDrive className="w-6 h-6 text-[#2D5A42]" /> DRIVE DE FICHAS
          </h2>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Repositório permanente de arquivos técnicos</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar no drive..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#2D5A42] outline-none"
            />
          </div>
          <Button variant="outline" size="sm" onClick={downloadBackup} title="Baixar Cópia de Segurança">
            <Download className="w-4 h-4 mr-2" /> BACKUP
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 overflow-hidden">
        {/* Barra Lateral de Pastas (Clientes) */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-y-auto p-4 flex flex-col gap-2 shadow-sm">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 mb-2">Pastas de Clientes</h3>
          <button 
            onClick={() => setSelectedClient(null)}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all ${!selectedClient ? 'bg-[#2D5A42] text-white shadow-lg' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            <Folder className="w-4 h-4" />
            <span className="text-xs font-bold uppercase truncate">Todos os Arquivos</span>
          </button>
          {clients.map(client => (
            <button 
              key={client}
              onClick={() => setSelectedClient(client)}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all ${selectedClient === client ? 'bg-[#2D5A42] text-white shadow-lg' : 'hover:bg-slate-50 text-slate-600'}`}
            >
              <Folder className="w-4 h-4 opacity-50" />
              <span className="text-xs font-bold uppercase truncate">{client}</span>
            </button>
          ))}
        </div>

        {/* Grade de Arquivos */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 p-6 overflow-y-auto shadow-sm">
          {selectedClient && (
            <div className="mb-6 flex items-center gap-2 text-slate-400">
               <button onClick={() => setSelectedClient(null)} className="hover:text-[#2D5A42] transition-colors"><HardDrive className="w-4 h-4" /></button>
               <ChevronRight className="w-3 h-3" />
               <span className="text-xs font-black uppercase text-slate-800 tracking-widest">{selectedClient}</span>
            </div>
          )}

          {filteredOrders.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-300">
              <FileText className="w-16 h-16 mb-4 opacity-20" />
              <p className="font-black uppercase text-xs tracking-[0.2em]">Nenhuma ficha encontrada</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredOrders.sort((a,b) => b.createdAt - a.createdAt).map(order => (
                <div 
                  key={order.id} 
                  className="group relative bg-slate-50 hover:bg-white border border-slate-200 hover:border-[#2D5A42]/30 p-4 rounded-2xl transition-all hover:shadow-xl cursor-pointer"
                  onClick={() => onView(order)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm group-hover:bg-[#E9F5EF] transition-colors">
                      <FileText className="w-6 h-6 text-[#2D5A42]" />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => { e.stopPropagation(); onRestore(order.id); }}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Mover de volta para Fila"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(order.id); }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Deletar permanentemente"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-slate-900 uppercase leading-tight truncate">{order.item}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase truncate">{order.cliente}</p>
                  </div>
                  
                  <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-slate-300" />
                      <span className="text-[9px] font-mono font-bold text-slate-400">{order.data}</span>
                    </div>
                    <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${order.archived ? 'bg-slate-200 text-slate-500' : 'bg-emerald-100 text-[#2D5A42]'}`}>
                      {order.archived ? 'ARQUIVADO' : 'EM FILA'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
