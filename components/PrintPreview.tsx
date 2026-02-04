
import React from 'react';
import { OrderFormData, OrderStatus } from '../types';
import { Button } from './Button';
import { Printer, ArrowLeft, Clock, Send, PackageCheck, Info, DollarSign, ShieldCheck } from 'lucide-react';

const AlfaLogoDoc: React.FC<{ className?: string }> = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="50" fill="#2D5A42"/>
    <text x="50" y="68" fontFamily="serif" fontSize="65" fill="white" textAnchor="middle" fontWeight="bold">α</text>
  </svg>
);

interface PrintPreviewProps {
  order: OrderFormData;
  onBack: () => void;
}

export const PrintPreview: React.FC<PrintPreviewProps> = ({ order, onBack }) => {
  const handlePrint = () => {
    window.print();
  };

  const Field = ({ label, value, className = "", noTruncate = false }: { label: string, value: string | number | undefined, className?: string, noTruncate?: boolean }) => (
    <div className={`border-b border-black pb-0.5 flex flex-col ${className}`}>
      <span className="text-[7px] font-black uppercase text-slate-500 leading-tight">{label}</span>
      <span className={`text-[11px] font-bold text-black uppercase min-h-[1.2rem] ${noTruncate ? 'whitespace-pre-wrap break-words' : 'truncate'}`}>
        {value || '---'}
      </span>
    </div>
  );

  return (
    <div className="bg-slate-100 min-h-screen p-4 md:p-8 print:p-0 print:bg-white">
      <div className="max-w-5xl mx-auto mb-6 flex justify-between items-center print:hidden">
        <Button variant="outline" onClick={onBack} className="font-bold uppercase text-xs">
          <ArrowLeft className="w-4 h-4 mr-2" /> Voltar para a Fila
        </Button>
        <Button variant="primary" onClick={handlePrint} className="font-black uppercase text-xs shadow-lg shadow-[#2D5A42]/20">
          <Printer className="w-4 h-4 mr-2" /> Imprimir Formulário Completo
        </Button>
      </div>

      <div className="bg-white max-w-5xl mx-auto p-8 shadow-2xl border border-slate-200 print:shadow-none print:border-none print:p-0">
        <div className="border-[2px] border-black p-4 relative flex flex-col gap-4 text-black">
          
          {/* Cabeçalho */}
          <div className="flex justify-between items-center border-b-2 border-black pb-3">
            <div className="flex items-center gap-3">
              <AlfaLogoDoc className="w-12 h-12" />
              <div className="flex flex-col">
                <h1 className="text-2xl font-black tracking-tighter uppercase italic leading-none text-[#2D5A42]">ALFAFLOW</h1>
                <span className="text-[8px] font-bold tracking-[0.2em] uppercase">Clicheria e Artes Gráficas</span>
              </div>
            </div>
            <div className="text-center">
              <h2 className="text-xl font-black tracking-widest uppercase">Pedido Técnico de Arte e Cyrel</h2>
              <p className="text-[10px] font-mono font-bold">Protocolo Único: {order.id}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`px-3 py-1 text-[9px] font-black text-white uppercase ${order.status === OrderStatus.SENT_TO_CLICHERIA ? 'bg-[#2D5A42]' : order.status === OrderStatus.READY ? 'bg-blue-600' : 'bg-amber-500'}`}>
                {order.status === OrderStatus.SENT_TO_CLICHERIA ? 'DESPACHADO' : order.status === OrderStatus.READY ? 'PRONTO' : 'PENDENTE'}
              </span>
              <span className="text-[8px] font-bold uppercase">Emissão: {new Date().toLocaleDateString('pt-BR')}</span>
            </div>
          </div>

          {/* Seção 1: Identificação */}
          <div className="grid grid-cols-4 gap-4">
            <Field label="Item / Produto" value={order.item} className="col-span-2" />
            <Field label="Data de Cadastro" value={order.data} />
            <Field label="Fabricante" value={order.fabricante} />
            <Field label="Cliente" value={order.cliente} className="col-span-2" />
            <Field label="Vendedor" value={order.vendedor} />
            <Field label="Contato / Tel" value={`${order.contato} ${order.telefone}`} />
          </div>

          {/* Seção 2: Especificações do Produto */}
          <div className="border border-black p-2 rounded-sm bg-slate-50/50">
            <h3 className="text-[8px] font-black uppercase tracking-widest mb-2 border-b border-black w-fit">01. Especificações Físicas do Produto</h3>
            <div className="grid grid-cols-5 gap-4">
              <Field label="Medida Saco" value={order.medidaSaco} />
              <Field label="Peso Líquido" value={order.pesoLiquido} />
              <Field label="Peso Embalagem" value={order.pesoEmbalagem} />
              <Field label="Validade" value={order.validade} />
              <Field label="Código de Barras" value={order.codigoBarras} />
            </div>
          </div>

          {/* Seção 3: Layout e Ferramental */}
          <div className="border border-black p-2 rounded-sm">
            <h3 className="text-[8px] font-black uppercase tracking-widest mb-2 border-b border-black w-fit">02. Layout e Ferramental de Impressão</h3>
            <div className="grid grid-cols-6 gap-4">
              <Field label="Tipo de Arte" value={order.tipoArte} />
              <Field label="Medida Arte" value={order.medidaArte} />
              <Field label="Cilindro" value={order.cilindro} />
              <Field label="Lineatura" value={order.lineatura} />
              <Field label="Nº Repetições" value={order.repeticoes} />
              <Field label="Nº de Pistas" value={order.numPistas} />
              <Field label="Possui Placa?" value={order.placa} />
              <Field label="Pigmento" value={order.pigmento} />
              <Field label="Espessura Cyrel" value={`${order.espessuraCyrel} mm`} />
              <Field label="Local Saída" value={order.localSaida} className="col-span-6 border-t border-black/10 pt-1" noTruncate />
            </div>
          </div>

          {/* Seção 4: Processo e Máquina */}
          <div className="border border-black p-2 rounded-sm bg-slate-50/50">
            <h3 className="text-[8px] font-black uppercase tracking-widest mb-2 border-b border-black w-fit">03. Parâmetros de Máquina e Processo</h3>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Máquina Destino" value={order.maquina} />
              <Field label="Tipo de Bobina" value={order.bobina} />
              <Field label="Sentido Impressão" value={order.tipoImpressao} />
            </div>
          </div>

          {/* Seção 5: Cores */}
          <div className="border border-black p-2 rounded-sm">
            <h3 className="text-[8px] font-black uppercase tracking-widest mb-2 border-b border-black w-fit">04. Sequência de Cores (Pantones / CMYK)</h3>
            <div className="grid grid-cols-4 gap-x-4 gap-y-1">
              {order.cores.map((c, i) => (
                <div key={i} className="flex items-center gap-2 border-b border-slate-200 py-1">
                  <span className="text-[9px] font-black bg-black text-white w-4 h-4 flex items-center justify-center rounded-full">{i+1}</span>
                  <span className="text-[10px] font-bold uppercase">{c || '---'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Seção 6: Aprovação e Custos */}
          <div className="border border-black p-2 rounded-sm bg-[#E9F5EF]/30">
            <h3 className="text-[8px] font-black uppercase tracking-widest mb-2 border-b border-black w-fit">05. Controle de Aprovação e Financeiro</h3>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Aprovado por" value={order.aprovadoResp} />
              <Field label="Data Aprovação" value={order.aprovadoEm} />
              <div className="border-b border-black pb-0.5 flex flex-col bg-yellow-50 px-1">
                <span className="text-[7px] font-black uppercase text-slate-500 leading-tight">DADOS DE FATURAMENTO</span>
                <span className="text-[11px] font-black text-black uppercase">{order.precoCyrel || '---'}</span>
              </div>
            </div>
          </div>

          {/* Seção 7: Observações */}
          <div className="border border-black p-2 rounded-sm flex-1">
            <h3 className="text-[8px] font-black uppercase tracking-widest mb-1">06. Observações Adicionais</h3>
            <p className="text-[10px] leading-tight font-medium italic">
              {order.observacao || 'Nenhuma observação técnica adicional informada para este pedido.'}
            </p>
          </div>

          {/* Rodapé de Rastreabilidade */}
          <div className="mt-2 pt-2 border-t-2 border-black">
            <div className="grid grid-cols-3 gap-0 border border-black text-center">
              <div className="border-r border-black p-2">
                <span className="text-[7px] font-black block uppercase">1. Solicitado / Entrega Arte</span>
                <span className="text-[10px] font-bold block uppercase">{order.solicitadoPor}</span>
                <span className="text-[8px] font-mono">{order.solicitadoEm}</span>
              </div>
              <div className="border-r border-black p-2 bg-slate-50">
                <span className="text-[7px] font-black block uppercase">2. Preparado / Conferido</span>
                <span className="text-[10px] font-bold block uppercase">{order.prontoPor || '---'}</span>
                <span className="text-[8px] font-mono">{order.prontoEm || '---'}</span>
              </div>
              <div className="p-2">
                <span className="text-[7px] font-black block uppercase">3. Despachado Clicheria</span>
                <span className="text-[10px] font-bold block uppercase">{order.enviadoPor || '---'}</span>
                <span className="text-[8px] font-mono">{order.enviadoEm || '---'}</span>
              </div>
            </div>
            
            <div className="mt-3 flex justify-between items-end">
              <div className="flex flex-col">
                <span className="text-[7px] font-bold uppercase opacity-50">Documento Gerado por: ALFAFLOW CLICHERIA Workflow System</span>
                <span className="text-[7px] font-bold uppercase opacity-50">Hash de Segurança: {order.id.toUpperCase()}-{Date.now()}</span>
              </div>
              <div className="text-[9px] font-black uppercase tracking-widest border-2 border-black px-4 py-1 italic bg-white shadow-[2px_2px_0px_black]">
                VIA DA PRODUÇÃO - CÓPIA CONTROLADA
              </div>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @media print {
          @page { 
            margin: 5mm; 
            size: A4 portrait; 
          }
          body { 
            background: white; 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact;
          }
          .print-hidden { display: none !important; }
          .shadow-2xl { box-shadow: none !important; }
          .bg-slate-100 { background: white !important; }
          .max-w-5xl { max-width: 100% !important; }
          .p-8 { padding: 0 !important; }
          .border-black { border-color: black !important; }
        }
      `}</style>
    </div>
  );
};
