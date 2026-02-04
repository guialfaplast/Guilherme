
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { OrderFormData, OrderStatus } from './types';
import { OrderForm } from './components/OrderForm';
import { OrderQueue } from './components/OrderQueue';
import { OrderDrive } from './components/OrderDrive';
import { PrintPreview } from './components/PrintPreview';
import { OrderDetailsModal } from './components/OrderDetailsModal';
import { SyncSettings } from './components/SyncSettings';
import { Button } from './components/Button';
import { syncService, SyncEnvelope } from './services/syncService';
import { LayoutDashboard, PlusCircle, Globe, RefreshCw, HardDrive, SignalHigh, AlertCircle, Database, ShieldCheck, Loader2, CloudCheck } from 'lucide-react';

const AlfaLogo: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="50" fill="#2D5A42"/>
    <text x="50" y="68" fontFamily="serif" fontSize="65" fill="white" textAnchor="middle" fontWeight="bold">α</text>
  </svg>
);

const App: React.FC = () => {
  const [orders, setOrders] = useState<OrderFormData[]>(() => {
    const saved = localStorage.getItem('alfaflow_orders_v8');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [view, setView] = useState<'queue' | 'form' | 'print' | 'drive'>('queue');
  const [editingOrder, setEditingOrder] = useState<OrderFormData | undefined>(undefined);
  const [selectedPrintOrder, setSelectedPrintOrder] = useState<OrderFormData | undefined>(undefined);
  const [viewingOrder, setViewingOrder] = useState<OrderFormData | undefined>(undefined);
  
  const [workspaceId, setWorkspaceId] = useState<string>(localStorage.getItem('alfaflow_workspace_id') || '');
  const [showSyncSettings, setShowSyncSettings] = useState(false);
  
  const [cloudStatus, setCloudStatus] = useState<'online' | 'offline' | 'syncing' | 'connecting'>('connecting');
  const [lastSyncTime, setLastSyncTime] = useState<string>(localStorage.getItem('alfaflow_last_sync') || 'Nunca');
  const [lastGlobalUpdate, setLastGlobalUpdate] = useState<number>(Number(localStorage.getItem('alfaflow_global_ts')) || 0);
  
  const ordersRef = useRef<OrderFormData[]>(orders);
  const syncLock = useRef(false);

  useEffect(() => { 
    ordersRef.current = orders;
    localStorage.setItem('alfaflow_orders_v8', JSON.stringify(orders));
  }, [orders]);

  // LÓGICA DE SINCRONIZAÇÃO GRANULAR ITEM A ITEM
  const mergeRemoteAndLocal = useCallback((remoteOrders: OrderFormData[]) => {
    const local = ordersRef.current;
    const map = new Map<string, OrderFormData>();
    
    // Adiciona todos os locais
    local.forEach(o => map.set(o.id, o));
    
    let hasChanges = false;
    
    // Compara com remotos
    remoteOrders.forEach(remote => {
      const localItem = map.get(remote.id);
      
      if (!localItem) {
        // Nova ficha que não temos
        map.set(remote.id, remote);
        hasChanges = true;
      } else {
        // Ficha existe nos dois: Vence a que tiver updatedAt mais alto
        if (remote.updatedAt > (localItem.updatedAt || 0)) {
          map.set(remote.id, remote);
          hasChanges = true;
        } else if ((localItem.updatedAt || 0) > remote.updatedAt) {
          // Nós temos uma versão mais nova que a nuvem, precisamos avisar a nuvem depois
          hasChanges = true;
        }
      }
    });

    const final = Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
    return { final, hasChanges };
  }, []);

  const performSync = useCallback(async (forcePush = false) => {
    if (!workspaceId || syncLock.current) return;
    syncLock.current = true;
    setCloudStatus('syncing');

    try {
      const envelope = await syncService.loadFromCloud(workspaceId);
      
      if (!envelope) {
        setCloudStatus('offline');
        syncLock.current = false;
        return;
      }

      const { final, hasChanges } = mergeRemoteAndLocal(envelope.orders);
      
      // Se houve mudanças na mesclagem ou se for um push forçado
      if (hasChanges || forcePush || envelope.lastGlobalUpdate > lastGlobalUpdate) {
        setOrders(final);
        setLastGlobalUpdate(Date.now());
        localStorage.setItem('alfaflow_global_ts', Date.now().toString());
        setLastSyncTime(new Date().toLocaleTimeString());
        localStorage.setItem('alfaflow_last_sync', new Date().toLocaleTimeString());
        
        // Sobe a versão unificada para a nuvem para que outros PCs também se atualizem
        await syncService.saveToCloud(workspaceId, final);
      }
      
      setCloudStatus('online');
    } catch (err) {
      setCloudStatus('offline');
    } finally {
      syncLock.current = false;
    }
  }, [workspaceId, mergeRemoteAndLocal, lastGlobalUpdate]);

  useEffect(() => {
    if (workspaceId) {
      performSync(true); // Sync inicial agressivo
      const interval = setInterval(() => performSync(), 5000); // Check a cada 5s
      return () => clearInterval(interval);
    } else {
      setShowSyncSettings(true);
    }
  }, [workspaceId, performSync]);

  const updateOrderList = async (newList: OrderFormData[]) => {
    setOrders(newList);
    setCloudStatus('syncing');
    const ok = await syncService.saveToCloud(workspaceId, newList);
    if (ok) {
      setCloudStatus('online');
      setLastSyncTime(new Date().toLocaleTimeString());
    } else {
      setCloudStatus('offline');
    }
  };

  const handleCreateOrder = (data: OrderFormData) => {
    const now = Date.now();
    const updatedData = { ...data, updatedAt: now, createdAt: data.createdAt || now };
    
    const existingIndex = orders.findIndex(o => o.id === data.id);
    const newList = existingIndex >= 0 ? [...orders] : [updatedData, ...orders];
    if (existingIndex >= 0) newList[existingIndex] = updatedData;
    
    updateOrderList(newList);
    setView('queue');
    setEditingOrder(undefined);
  };

  const handleUpdateStatus = (id: string, status: OrderStatus, resp?: string, date?: string) => {
    const newList = orders.map(o => {
      if (o.id === id) {
        const up: any = { status, updatedAt: Date.now() };
        if (status === OrderStatus.READY) { up.prontoPor = resp; up.prontoEm = date; }
        if (status === OrderStatus.SENT_TO_CLICHERIA) { up.enviadoPor = resp; up.enviadoEm = date; }
        return { ...o, ...up };
      }
      return o;
    });
    updateOrderList(newList);
  };

  const handleTogglePause = (id: string, reason?: string) => {
    const newList = orders.map(o => {
      if (o.id === id) {
        return { ...o, isPaused: !o.isPaused, pauseReason: !o.isPaused ? reason : undefined, updatedAt: Date.now() };
      }
      return o;
    });
    updateOrderList(newList);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('CUIDADO: Isso excluirá a ficha em TODOS os PCs. Confirmar?')) {
      updateOrderList(orders.filter(o => o.id !== id));
    }
  };

  const handleArchive = (id: string) => {
    updateOrderList(orders.map(o => o.id === id ? { ...o, archived: true, updatedAt: Date.now() } : o));
  };

  const handleRestore = (id: string) => {
    updateOrderList(orders.map(o => o.id === id ? { ...o, archived: false, updatedAt: Date.now() } : o));
  };

  const handleSaveWorkspace = (id: string) => {
    const cleanId = id.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!cleanId) return;
    setWorkspaceId(cleanId);
    localStorage.setItem('alfaflow_workspace_id', cleanId);
    setShowSyncSettings(false);
    // Limpa estado local para forçar download do novo canal
    setOrders([]);
    setLastGlobalUpdate(0);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-4 md:px-8 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setView('queue')}>
            <div className="p-2 bg-[#2D5A42] rounded-2xl shadow-lg shadow-[#2D5A42]/20">
              <AlfaLogo className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter uppercase italic leading-none text-slate-900">ALFAFLOW</h1>
              <div className="flex items-center gap-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Sincronia Multi-Terminal</p>
                <span className="text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full font-black text-[#2D5A42] border border-emerald-100 uppercase">
                  CANAL: {workspaceId || 'OFFLINE'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all ${
              cloudStatus === 'online' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
              cloudStatus === 'syncing' ? 'bg-blue-50 border-blue-100 text-blue-700' :
              'bg-red-50 border-red-100 text-red-700 animate-pulse'
            }`}>
              {cloudStatus === 'syncing' ? <Loader2 className="w-4 h-4 animate-spin" /> : 
               cloudStatus === 'online' ? <SignalHigh className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span className="text-[10px] font-black uppercase tracking-[0.1em]">
                {cloudStatus === 'online' ? 'REDE OK' : cloudStatus === 'syncing' ? 'CONECTANDO' : 'PC DESCONECTADO'}
              </span>
            </div>

            <button 
              onClick={() => setShowSyncSettings(true)}
              className="p-3 text-slate-400 hover:text-[#2D5A42] hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-200"
              title="Configurar Sincronia"
            >
              <Globe className="w-6 h-6" />
            </button>

            <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>

            <Button 
              variant={view === 'form' ? 'primary' : 'outline'} 
              size="md" 
              onClick={() => { setEditingOrder(undefined); setView('form'); }}
              className="font-black text-[10px] uppercase tracking-widest border-2"
            >
              <PlusCircle className="w-5 h-5 mr-2" /> NOVA FICHA
            </Button>
          </div>
        </div>

        <nav className="max-w-7xl mx-auto mt-6 flex gap-3">
           <button 
             onClick={() => setView('queue')}
             className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 border-2 ${view === 'queue' ? 'bg-[#2D5A42] border-[#2D5A42] text-white shadow-xl shadow-[#2D5A42]/20' : 'text-slate-400 border-transparent hover:bg-slate-100'}`}
           >
             <LayoutDashboard className="w-4 h-4" /> FILA DE PRODUÇÃO
           </button>
           <button 
             onClick={() => setView('drive')}
             className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 border-2 ${view === 'drive' ? 'bg-[#2D5A42] border-[#2D5A42] text-white shadow-xl shadow-[#2D5A42]/20' : 'text-slate-400 border-transparent hover:bg-slate-100'}`}
           >
             <HardDrive className="w-4 h-4" /> DRIVE ARQUIVO
           </button>
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">
        {view === 'queue' && (
          <OrderQueue 
            orders={orders} 
            onUpdateStatus={handleUpdateStatus}
            onEdit={(o) => { setEditingOrder(o); setView('form'); }}
            onDelete={handleDelete}
            onArchive={handleArchive}
            onPrint={(o) => { setSelectedPrintOrder(o); setView('print'); }}
            onView={setViewingOrder}
            onTogglePause={handleTogglePause}
          />
        )}
        
        {view === 'form' && (
          <OrderForm 
            onSubmit={handleCreateOrder} 
            initialData={editingOrder} 
            onCancel={() => setView('queue')} 
          />
        )}

        {view === 'drive' && (
          <OrderDrive 
            orders={orders}
            onView={setViewingOrder}
            onRestore={handleRestore}
            onDelete={handleDelete}
          />
        )}

        {view === 'print' && selectedPrintOrder && (
          <PrintPreview order={selectedPrintOrder} onBack={() => setView('queue')} />
        )}
      </main>

      {viewingOrder && (
        <OrderDetailsModal 
          order={viewingOrder} 
          onClose={() => setViewingOrder(undefined)}
          onEdit={(order) => {
            setViewingOrder(undefined);
            setEditingOrder(order);
            setView('form');
          }}
        />
      )}

      {showSyncSettings && (
        <SyncSettings 
          workspaceId={workspaceId} 
          onSave={handleSaveWorkspace}
          onClose={() => workspaceId && setShowSyncSettings(false)}
          AlfaLogo={AlfaLogo}
        />
      )}

      <footer className="bg-white border-t border-slate-200 px-8 py-3 flex justify-between items-center text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
             <Database className="w-3 h-3 text-[#2D5A42]" /> BANCO: <span className="text-slate-900">{workspaceId.toUpperCase()}</span>
          </span>
          <span className="flex items-center gap-2">
            <RefreshCw className={`w-3 h-3 ${cloudStatus === 'syncing' ? 'animate-spin text-blue-500' : ''}`} /> 
            ÚLTIMA ATUALIZAÇÃO: <span className="text-slate-900">{lastSyncTime}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3 h-3 text-emerald-500" />
          ALFAFLOW PRO CLOUD v8.2
        </div>
      </footer>
    </div>
  );
};

export default App;
