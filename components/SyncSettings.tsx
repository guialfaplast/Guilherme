
import React, { useState } from 'react';
import { Button } from './Button';
import { Cloud, Link, Copy, Check, Users, ShieldCheck, Wifi, Info } from 'lucide-react';

interface SyncSettingsProps {
  workspaceId: string;
  onSave: (id: string) => void;
  onClose: () => void;
  AlfaLogo: React.FC<{ className?: string }>;
}

export const SyncSettings: React.FC<SyncSettingsProps> = ({ workspaceId, onSave, onClose, AlfaLogo }) => {
  const [tempId, setTempId] = useState(workspaceId);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(tempId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerate = () => {
    const newId = 'alfa-' + Math.random().toString(36).substr(2, 5);
    setTempId(newId);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-lg">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200">
        <div className="p-10 bg-[#2D5A42] text-white text-center relative overflow-hidden">
          {/* Decorative Background Elements */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-black/10 rounded-full blur-3xl"></div>
          
          <div className="mx-auto w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center mb-6 shadow-2xl">
            <AlfaLogo className="w-14 h-14" />
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter leading-none mb-2">Canal de Sincronia</h2>
          <p className="text-[#E9F5EF] text-xs font-bold uppercase tracking-widest opacity-80 italic">Todos os PCs devem usar o mesmo ID</p>
        </div>
        
        <div className="p-10 space-y-8">
          <div className="bg-emerald-50 border-2 border-emerald-100 p-6 rounded-[1.5rem] space-y-4">
             <div className="flex items-center gap-3">
               <div className="p-2 bg-emerald-500 rounded-lg text-white">
                 <Wifi className="w-5 h-5" />
               </div>
               <h3 className="text-xs font-black text-emerald-900 uppercase tracking-widest">Regra de Paridade AlfaFlow</h3>
             </div>
             <p className="text-xs text-emerald-800 leading-relaxed font-bold uppercase">
               Para que o PC 1 e o PC 2 vejam a mesma fila, o texto abaixo deve ser <span className="underline decoration-2">exatamente igual</span> em ambos.
             </p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Identificador Único do Grupo</label>
              <button onClick={handleGenerate} className="text-[10px] font-black text-[#2D5A42] uppercase hover:underline">Novo Código</button>
            </div>
            
            <div className="flex gap-2">
              <input 
                type="text" 
                value={tempId}
                onChange={(e) => setTempId(e.target.value.toLowerCase().trim())}
                placeholder="Ex: central-clicheria"
                className="flex-1 border-2 border-slate-100 bg-slate-50 rounded-2xl px-5 py-4 text-sm font-black uppercase tracking-widest focus:border-[#2D5A42] focus:bg-white outline-none transition-all placeholder:text-slate-300 shadow-inner"
              />
              <button 
                onClick={handleCopy}
                className="p-4 text-slate-400 hover:text-[#2D5A42] bg-slate-50 hover:bg-[#E9F5EF] border border-slate-100 rounded-2xl transition-all"
                title="Copiar Código"
              >
                {copied ? <Check className="w-6 h-6 text-[#2D5A42]" /> : <Copy className="w-6 h-6" />}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
             <Info className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
             <p className="text-[10px] text-slate-500 font-bold uppercase leading-tight">
               Ao confirmar, este PC irá se conectar ao banco de dados compartilhado. Mudanças feitas aqui serão transmitidas aos outros terminais em tempo real.
             </p>
          </div>
        </div>

        <div className="p-10 bg-slate-50 border-t border-slate-100 flex justify-between gap-4">
          <Button variant="ghost" onClick={onClose} className="uppercase font-black text-xs">Sair</Button>
          <Button variant="primary" onClick={() => onSave(tempId)} className="uppercase font-black text-xs px-12 py-4 shadow-xl shadow-[#2D5A42]/30 rounded-2xl">
            Conectar e Unificar PCs
          </Button>
        </div>
      </div>
    </div>
  );
};
