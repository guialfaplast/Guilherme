
export enum OrderStatus {
  PENDING = 'PENDING',          // PENDENTE
  READY = 'READY',              // PRONTA
  SENT_TO_CLICHERIA = 'SENT_TO_CLICHERIA', // ENVIADO PARA CLICHERIA
  CANCELLED = 'CANCELLED'
}

export interface OrderFormData {
  id: string;
  item: string;
  data: string;
  fabricante: string;
  cliente: string;
  contato: string;
  telefone: string;
  vendedor: string;
  
  // Dados do Layout
  medidaSaco: string;
  pigmento: string;
  medidaArte: string;
  tipoArte: 'Nova' | 'Encaixe' | 'Modificacao';
  pesoLiquido: string;
  pesoEmbalagem: string;
  validade: string;
  codigoBarras: string;
  repeticoes: string;
  placa: 'Sim' | 'Nao';
  numPistas: string;
  cores: string[];
  cilindro: string;
  maquina: string;
  bobina: string;
  lineatura: string;
  espessuraCyrel: '1.14' | '2.8';
  tipoImpressao: 'Interna' | 'Externa';
  observacao: string;
  localSaida: string;

  // Footer / Tracking
  arteEntregueEm: string;
  arteEntregueResp: string; 
  
  aprovadoEm: string;
  aprovadoResp: string;
  precoCyrel: string;

  // Workflow Tracking
  status: OrderStatus;
  archived?: boolean;
  isPaused?: boolean; 
  pauseReason?: string;
  
  // Histórico Acumulativo
  solicitadoPor: string;
  solicitadoEm: string;
  
  prontoPor?: string;
  prontoEm?: string;
  
  enviadoPor?: string;
  enviadoEm?: string;

  createdAt: number;
  updatedAt: number; // Campo crítico para sincronia entre PCs
}
