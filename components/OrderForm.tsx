
import React, { useState } from 'react';
import { FormInput } from './FormInput';
import { Button } from './Button';
import { OrderFormData, OrderStatus } from '../types';
import { extractFormDataFromImage } from '../services/geminiService';
import { Wand2, Save, FileImage, UserCircle, Layers, Settings2, History, Info, DollarSign, CheckCircle } from 'lucide-react';

interface OrderFormProps {
  onSubmit: (data: OrderFormData) => void;
  initialData?: Partial<OrderFormData>;
  onCancel?: () => void;
}

const emptyOrder: OrderFormData = {
  id: '',
  item: '',
  data: new Date().toISOString().split('T')[0],
  fabricante: '',
  cliente: '',
  contato: '',
  telefone: '',
  vendedor: '',
  medidaSaco: '',
  pigmento: '',
  medidaArte: '',
  tipoArte: 'Nova',
  pesoLiquido: '',
  pesoEmbalagem: '',
  validade: '',
  codigoBarras: '',
  repeticoes: '',
  placa: 'Nao',
  numPistas: '',
  cores: ['', '', '', '', '', '', '', ''],
  cilindro: '',
  maquina: '',
  bobina: '',
  lineatura: '',
  espessuraCyrel: '1.14',
  tipoImpressao: 'Interna',
  observacao: '',
  localSaida: '',
  arteEntregueEm: new Date().toISOString().split('T')[0],
  arteEntregueResp: '',
  aprovadoEm: '',
  aprovadoResp: '',
  precoCyrel: '',
  status: OrderStatus.PENDING,
  solicitadoPor: '',
  solicitadoEm: '',
  createdAt: Date.now(),
  // Adding missing updatedAt property to satisfy OrderFormData interface
  updatedAt: Date.now()
};

export const OrderForm: React.FC<OrderFormProps> = ({ onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState<OrderFormData>({
    ...emptyOrder,
    ...initialData,
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    cores: initialData?.cores 
      ? [...initialData.cores, ...Array(Math.max(0, 8 - initialData.cores.length)).fill('')].slice(0, 8)
      : emptyOrder.cores
  });
  const [isProcessingAI, setIsProcessingAI] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCoreChange = (index: number, value: string) => {
    const newCores = [...formData.cores];
    newCores[index] = value;
    setFormData(prev => ({ ...prev, cores: newCores }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingAI(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const extracted = await extractFormDataFromImage(base64);
      setFormData(prev => ({
        ...prev,
        ...extracted,
        tipoArte: extracted.tipoArte as any || prev.tipoArte,
        placa: extracted.placa as any || prev.placa,
        espessuraCyrel: extracted.espessuraCyrel as any || prev.espessuraCyrel,
        tipoImpressao: extracted.tipoImpressao as any || prev.tipoImpressao,
        cores: extracted.cores ? extracted.cores.slice(0, 8) : prev.cores,
      }));
      setIsProcessingAI(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const formattedDate = now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    
    const finalData = {
      ...formData,
      solicitadoPor: formData.arteEntregueResp || formData.solicitadoPor,
      solicitadoEm: formData.solicitadoEm || formattedDate
    };
    
    onSubmit(finalData);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl mx-auto space-y-8 bg-white p-8 rounded-2xl shadow-2xl border border-slate-200">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter italic leading-none">Dados do Pedido</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Preencha todos os campos técnicos para garantir a sincronia perfeita.</p>
        </div>
        <div className="flex items-center gap-3">
          <input type="file" id="ai-scan" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={isProcessingAI} />
          <Button type="button" variant="outline" size="sm" isLoading={isProcessingAI} onClick={() => document.getElementById('ai-scan')?.click()} className="border-2 border-[#2D5A42]/20 hover:bg-[#E9F5EF]">
            <Wand2 className="w-4 h-4 mr-2 text-[#2D5A42]" /> ESCANEAR FORMULÁRIO IA
          </Button>
          {onCancel && <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Sair</Button>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-amber-50 p-6 rounded-2xl border-2 border-amber-200 shadow-sm space-y-4">
          <h4 className="text-xs font-black text-amber-900 uppercase tracking-widest flex items-center gap-2">
            <UserCircle className="w-4 h-4" /> Responsável Solicitação
          </h4>
          <FormInput 
            label="QUEM SOLICITOU?" 
            name="arteEntregueResp" 
            value={formData.arteEntregueResp} 
            onChange={handleChange} 
            placeholder="Nome de quem está lançando" 
            required 
          />
        </div>

        <div className="bg-[#E9F5EF] p-6 rounded-2xl border-2 border-[#2D5A42]/20 shadow-sm space-y-4">
          <h4 className="text-xs font-black text-[#2D5A42] uppercase tracking-widest flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> Aprovação e Custos
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Aprovado por" name="aprovadoResp" value={formData.aprovadoResp} onChange={handleChange} />
            <FormInput label="Data Aprovação" name="aprovadoEm" type="date" value={formData.aprovadoEm} onChange={handleChange} />
            <FormInput label="DADOS DE FATURAMENTO" name="precoCyrel" value={formData.precoCyrel} onChange={handleChange} placeholder="Valores, NF ou Observações Financeiras" className="col-span-2" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <FormInput label="Item / Produto" name="item" value={formData.item} onChange={handleChange} required />
        <FormInput label="Data de Cadastro" name="data" type="date" value={formData.data} onChange={handleChange} required />
        <FormInput label="Fabricante" name="fabricante" value={formData.fabricante} onChange={handleChange} />
        <FormInput label="Cliente" name="cliente" value={formData.cliente} onChange={handleChange} required />
        <FormInput label="Vendedor" name="vendedor" value={formData.vendedor} onChange={handleChange} required />
        <div className="grid grid-cols-2 gap-2">
          <FormInput label="Contato" name="contato" value={formData.contato} onChange={handleChange} />
          <FormInput label="Telefone" name="telefone" value={formData.telefone} onChange={handleChange} />
        </div>
      </div>

      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-6">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center">
          <Layers className="w-4 h-4 mr-2" /> Dados Técnicos do Layout
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
           <FormInput label="Medida Saco" name="medidaSaco" value={formData.medidaSaco} onChange={handleChange} />
           <FormInput label="Pigmento" name="pigmento" value={formData.pigmento} onChange={handleChange} />
           <FormInput label="Medida Arte" name="medidaArte" value={formData.medidaArte} onChange={handleChange} />
           <div className="space-y-1">
             <label className="block text-sm font-medium text-slate-700">Tipo Arte</label>
             <select name="tipoArte" value={formData.tipoArte} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:ring-[#2D5A42] border p-2 text-sm">
                <option value="Nova">Nova</option>
                <option value="Encaixe">Encaixe</option>
                <option value="Modificacao">Modificação</option>
             </select>
           </div>
           <FormInput label="Peso Líquido" name="pesoLiquido" value={formData.pesoLiquido} onChange={handleChange} />
           <FormInput label="Peso Embalagem" name="pesoEmbalagem" value={formData.pesoEmbalagem} onChange={handleChange} />
           <FormInput label="Validade" name="validade" value={formData.validade} onChange={handleChange} />
           <FormInput label="Cód. Barras" name="codigoBarras" value={formData.codigoBarras} onChange={handleChange} />
           <FormInput label="Nº Repetições" name="repeticoes" value={formData.repeticoes} onChange={handleChange} />
           <FormInput label="Nº Pistas" name="numPistas" value={formData.numPistas} onChange={handleChange} />
           <div className="space-y-1">
             <label className="block text-sm font-medium text-slate-700">Placa?</label>
             <select name="placa" value={formData.placa} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:ring-[#2D5A42] border p-2 text-sm">
                <option value="Sim">Sim</option>
                <option value="Nao">Não</option>
             </select>
           </div>
           <FormInput label="Cilindro" name="cilindro" value={formData.cilindro} onChange={handleChange} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Cores (Até 8 Cores)</label>
          <div className="grid grid-cols-2 gap-3">
            {formData.cores.map((color, idx) => (
              <input
                key={idx}
                type="text"
                value={color}
                onChange={(e) => handleCoreChange(idx, e.target.value)}
                className="block w-full rounded-lg border-slate-200 shadow-sm focus:ring-[#2D5A42] text-xs p-3 border bg-slate-50/50"
                placeholder={`Cor ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center">
            <Settings2 className="w-4 h-4 mr-2" /> Máquina e Impressão
          </h3>
          <div className="grid grid-cols-2 gap-4">
             <FormInput label="Máquina" name="maquina" value={formData.maquina} onChange={handleChange} />
             <FormInput label="Tipo Bobina" name="bobina" value={formData.bobina} onChange={handleChange} />
             <FormInput label="Lineatura" name="lineatura" value={formData.lineatura} onChange={handleChange} />
             <div className="space-y-1">
               <label className="block text-sm font-medium text-slate-700">Espessura Cyrel</label>
               <select name="espessuraCyrel" value={formData.espessuraCyrel} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:ring-[#2D5A42] border p-2 text-sm">
                  <option value="1.14">1.14 mm</option>
                  <option value="2.8">2.8 mm</option>
               </select>
             </div>
             <div className="space-y-1 col-span-2">
               <label className="block text-sm font-medium text-slate-700">Sentido Impressão</label>
               <select name="tipoImpressao" value={formData.tipoImpressao} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:ring-[#2D5A42] border p-2 text-sm">
                  <option value="Interna">Interna</option>
                  <option value="Externa">Externa</option>
               </select>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
        <FormInput label="Local de Saída" name="localSaida" value={formData.localSaida} onChange={handleChange} type="textarea" placeholder="Digite o endereço completo de saída" />
        <FormInput label="Observações de Produção" name="observacao" type="textarea" value={formData.observacao} onChange={handleChange} />
      </div>

      <div className="flex justify-end gap-4 pt-8 border-t border-slate-100">
        <Button type="button" variant="outline" onClick={onCancel} className="px-8 py-3 font-bold uppercase text-xs tracking-widest">Descartar</Button>
        <Button type="submit" variant="primary" className="px-12 py-3 shadow-xl shadow-[#2D5A42]/20 font-black uppercase text-xs tracking-widest">
          <Save className="w-5 h-5 mr-2" />
          SALVAR E SINCRONIZAR FILA
        </Button>
      </div>
    </form>
  );
};
