export type AccentPalette = 'tangerina' | 'esmeralda' | 'violeta' | 'ambar';
export type ThemeMode = 'light' | 'dark' | 'system';

export type NavRoute =
  | 'visao-geral'
  | 'clientes'
  | 'orcamentos'
  | 'agenda'
  | 'contratos-pix'
  | 'checklists-catalogo'
  | 'disparos'
  | 'fluxo-ia'
  | 'guia'
  | 'configuracoes';

export type EventStage =
  | 'Triagem'
  | 'Orçamento Enviado'
  | 'Sinal Pendente'
  | 'Confirmado'
  | 'Realizado';

export type EventCategory = 'Casamento' | '15 Anos' | 'Corporativo' | 'Infantil' | 'Aniversário';

export interface VenueHall {
  id: string;
  name: string;
  capacity: number;
  basePrice: number;
  color: string;
  openHour: string;
  closeHour: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: 'Buffet' | 'Decoração' | 'Bebidas' | 'Estrutura' | 'Mídia / PDF';
  pricingType: 'per_guest' | 'fixed';
  price: number;
  description: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'pdf';
}

export interface Client {
  id: string;
  name: string;
  document: string; // CPF ou CNPJ
  email: string;
  phone: string; // +55...
  city: string;
  tag: 'Noivos' | 'Aniversariante' | 'Corporativo' | 'VIP';
  notes: string;
  createdAt: string;
}

export interface Installment {
  id: string;
  eventId: string;
  label: string; // e.g., "Sinal de Reserva (30%)" | "Parcela 1/3"
  dueDate: string;
  amount: number;
  status: 'Aguardando' | 'Liquidado' | 'Atrasado';
  pixTxId?: string;
  pixCopyPaste?: string;
  pixQrDataUrl?: string;
  paidAt?: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  assignee: string;
  done: boolean;
}

export interface FestaEvent {
  id: string;
  protocol: string;
  title: string;
  category: EventCategory;
  clientId: string;
  clientName: string;
  hallId: string;
  hallName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  guests: number;
  stage: EventStage;
  items: { catalogId: string; name: string; pricingType: 'per_guest' | 'fixed'; unitPrice: number; subtotal: number }[];
  totalAmount: number;
  depositPercent: number;
  installmentsCount: number;
  contractSigned: boolean;
  checklist: ChecklistItem[];
  notes: string;
  createdAt: string;
}

export interface AntiBanConfig {
  enabled: boolean;
  delayMinSec: number;
  delayMaxSec: number;
  batchSize: number;
  batchPauseSec: number;
  limitPerHour: number;
  limitPerDay: number;
  sentLastHour: number;
  sentToday: number;
  silentWindowEnabled: boolean;
  silentStartHour: number;
  silentEndHour: number;
  dedupHours: number;
  spintaxEnabled: boolean;
  simulateTyping: boolean;
  events: {
    onNewClient: boolean;
    onNewEvent: boolean;
    onStageAdvance: boolean;
    onPixConfirmed: boolean;
  };
}

export interface EvolutionConfig {
  baseUrl: string;
  globalApiKey: string;
  instanceName: string;
  connected: boolean;
  webhookUrl: string;
}

export interface MercadoPagoConfig {
  environment: 'sandbox' | 'production';
  publicKey: string;
  accessToken: string;
  webhookSecret: string;
  webhookUrl: string;
}

export interface SmtpConfig {
  host: string;
  port: number;
  secure: 'TLS' | 'SSL';
  user: string;
  password: string;
  senderName: string;
  senderEmail: string;
  htmlTemplate: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  trigger: 'Manual' | 'Orçamento' | 'Cobrança PIX' | 'Checklist' | 'Pós-Evento';
  content: string;
}

export interface MessageLog {
  id: string;
  timestamp: string;
  recipientName: string;
  phoneOrEmail: string;
  channel: 'WhatsApp' | 'SMTP';
  direction: 'Enviada' | 'Recebida';
  status: 'Entregue' | 'Anti-Ban' | 'Falha' | 'Lida';
  trigger: string;
  preview: string;
  antiBanReason?: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  content: string;
  updatedAt: string;
}

export interface AiAgentConfig {
  enabled: boolean;
  model: 'gpt-4o-mini' | 'gpt-4o';
  temperature: number;
  tone: 'Acolhedor & Sofisticado' | 'Objetivo & Comercial' | 'Descontraído & Festivo';
  welcomeMessage: string;
  systemPrompt: string;
  humanHandoffKeywords: string[];
  autoCreateBudget: boolean;
}

export interface WorkspaceRules {
  workspaceName: string;
  mode: 'demo' | 'clean';
  defaultDepositPercent: number;
  defaultInstallments: number;
  acceptedPayments: string[];
  cnpj: string;
  city: string;
}
