import type {
  AiAgentConfig,
  AntiBanConfig,
  CatalogItem,
  Client,
  EvolutionConfig,
  FestaEvent,
  Installment,
  KnowledgeArticle,
  MercadoPagoConfig,
  MessageLog,
  MessageTemplate,
  SmtpConfig,
  VenueHall,
  WorkspaceRules,
} from '../types';

export const DEFAULT_ANTI_BAN: AntiBanConfig = {
  enabled: true,
  delayMinSec: 8,
  delayMaxSec: 18,
  batchSize: 12,
  batchPauseSec: 45,
  limitPerHour: 45,
  limitPerDay: 280,
  sentLastHour: 9,
  sentToday: 42,
  silentWindowEnabled: true,
  silentStartHour: 21,
  silentEndHour: 8,
  dedupHours: 24,
  spintaxEnabled: true,
  simulateTyping: true,
  events: {
    onNewClient: true,
    onNewEvent: true,
    onStageAdvance: true,
    onPixConfirmed: true,
  },
};

export const DEFAULT_EVOLUTION: EvolutionConfig = {
  baseUrl: 'https://evo.afcode.com.br',
  globalApiKey: 'evo_live_9f8a7c6d5e4b3a210',
  instanceName: 'festaflow-principal',
  connected: true,
  webhookUrl: 'https://supabase.afcode.com.br/functions/v1/festaflow-evo-webhook',
};

export const DEFAULT_MERCADOPAGO: MercadoPagoConfig = {
  environment: 'sandbox',
  publicKey: 'TEST-7a9d31c0-9f1a-4b22-a118-092837465511',
  accessToken: 'TEST-4918273645019283-120105-a1b2c3d4e5f6g7h8-192837465',
  webhookSecret: 'whsec_ff_99281a77bc442019',
  webhookUrl: 'https://supabase.afcode.com.br/functions/v1/festaflow-mp-webhook',
};

export const DEFAULT_SMTP: SmtpConfig = {
  host: 'smtp.hostinger.com',
  port: 587,
  secure: 'TLS',
  user: 'contato@villalumiere.com.br',
  password: '••••••••••••',
  senderName: 'Villa Lumière Eventos',
  senderEmail: 'contato@villalumiere.com.br',
  htmlTemplate: `<div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;background:#EFECE6;padding:24px;border-radius:16px;">
  <div style="background:#161413;color:#FFFFFF;padding:20px 24px;border-radius:14px;">
    <h2 style="margin:0;font-size:20px;">Villa Lumière · RCS Festa Flow</h2>
    <p style="margin:4px 0 0;opacity:0.75;font-size:13px;">Proposta & Reserva de Evento</p>
  </div>
  <div style="background:#FFFFFF;padding:24px;border-radius:14px;margin-top:14px;color:#161413;">
    <p>Olá <strong>{{nome_cliente}}</strong>,</p>
    <p>Preparamos com carinho os detalhes do seu evento <strong>{{nome_evento}}</strong>.</p>
    <p style="background:#F7F5F0;padding:12px 16px;border-radius:10px;">
      <strong>Sinal para reserva:</strong> {{valor_sinal}}<br/>
      <strong>E-mail cadastrado:</strong> {{email_cliente}}
    </p>
    <p><a href="{{link_contrato}}" style="display:inline-block;background:#D94E28;color:#FFFFFF;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:700;">Acessar Proposta & PIX</a></p>
  </div>
</div>`,
};

export const DEFAULT_AI_CONFIG: AiAgentConfig = {
  enabled: true,
  model: 'gpt-4o-mini',
  temperature: 0.35,
  tone: 'Acolhedor & Sofisticado',
  welcomeMessage:
    'Olá! Sou a assistente virtual da Villa Lumière Eventos. Posso verificar datas disponíveis, calcular seu orçamento na hora e enviar o cardápio completo. Qual tipo de festa você está planejando?',
  systemPrompt:
    'Você é a concierge oficial da Villa Lumière no RCS Festa Flow. Use exclusivamente os salões, preços por convidado, taxas fixas e datas ocupadas do contexto. Sempre peça: tipo de evento, data desejada, nº de convidados e nome completo. Se o cliente pedir desconto fora da tabela ou falar com humano, acione o transbordo.',
  humanHandoffKeywords: ['falar com atendente', 'gerente', 'humano', 'desconto especial', 'reclamação'],
  autoCreateBudget: true,
};

export const DEMO_RULES: WorkspaceRules = {
  workspaceName: 'Villa Lumière Eventos',
  mode: 'demo',
  defaultDepositPercent: 30,
  defaultInstallments: 4,
  acceptedPayments: ['PIX Mercado Pago', 'Cartão até 6x', 'Transferência TED'],
  cnpj: '42.819.304/0001-55',
  city: 'São Paulo',
};

export const CLEAN_RULES: WorkspaceRules = {
  workspaceName: 'Meu Espaço de Eventos',
  mode: 'clean',
  defaultDepositPercent: 30,
  defaultInstallments: 3,
  acceptedPayments: ['PIX Mercado Pago'],
  cnpj: '',
  city: 'São Paulo',
};

export const DEMO_HALLS: VenueHall[] = [
  { id: 'hall-1', name: 'Salão Cristal Imperial', capacity: 280, basePrice: 8500, color: '#D94E28', openHour: '10:00', closeHour: '02:00' },
  { id: 'hall-2', name: 'Jardim Botânico Pergolado', capacity: 160, basePrice: 6200, color: '#0F766E', openHour: '09:00', closeHour: '23:00' },
  { id: 'hall-3', name: 'Rooftop Lumière Lounge', capacity: 110, basePrice: 4800, color: '#5B3FD9', openHour: '14:00', closeHour: '01:00' },
];

export const DEMO_CATALOG: CatalogItem[] = [
  {
    id: 'cat-1',
    name: 'Buffet Gastronômico Clássico',
    category: 'Buffet',
    pricingType: 'per_guest',
    price: 165,
    description: 'Coquetel de entrada, jantar completo com 2 proteínas, risoto e mesa de sobremesas.',
  },
  {
    id: 'cat-2',
    name: 'Open Bar Signature & Drinks',
    category: 'Bebidas',
    pricingType: 'per_guest',
    price: 68,
    description: 'Bartenders, gin tônica, caipirinhas gourmet, espumante e bebidas não alcoólicas.',
  },
  {
    id: 'cat-3',
    name: 'Decoração Floral Premium',
    category: 'Decoração',
    pricingType: 'fixed',
    price: 4900,
    description: 'Arranjos naturais da estação, mesa do bolo cenográfica e iluminação cênica.',
  },
  {
    id: 'cat-4',
    name: 'DJ, Som & Pista de LED',
    category: 'Estrutura',
    pricingType: 'fixed',
    price: 3200,
    description: 'Equipamento completo de áudio, DJ residente por 6h e pista Paris iluminada.',
  },
  {
    id: 'cat-5',
    name: 'Cardápio Casamentos 2026 (PDF)',
    category: 'Mídia / PDF',
    pricingType: 'fixed',
    price: 0,
    description: 'Arquivo oficial para envio rápido via WhatsApp no atendimento.',
    mediaUrl: 'https://cdn.festaflow.afcode.com.br/midias/cardapio-casamentos-2026.pdf',
    mediaType: 'pdf',
  },
  {
    id: 'cat-6',
    name: 'Tour Salão Cristal (Foto HD)',
    category: 'Mídia / PDF',
    pricingType: 'fixed',
    price: 0,
    description: 'Foto em alta resolução com montagem imperial para 250 convidados.',
    mediaUrl: 'https://cdn.festaflow.afcode.com.br/midias/salao-cristal-tour.jpg',
    mediaType: 'image',
  },
];

export const DEMO_CLIENTS: Client[] = [
  {
    id: 'cli-1',
    name: 'Camila & Rafael Mendes',
    document: '39053344705',
    email: 'camila.rafael@gmail.com',
    phone: '+5511998421102',
    city: 'São Paulo - SP',
    tag: 'Noivos',
    notes: 'Cerimônia ao ar livre no Jardim Botânico + recepção Cristal.',
    createdAt: '2026-11-05',
  },
  {
    id: 'cli-2',
    name: 'Helena Costa Ferreira',
    document: '52998224725',
    email: 'helena.ferreira@uol.com.br',
    phone: '+5511987114409',
    city: 'Barueri - SP',
    tag: 'Aniversariante',
    notes: 'Festa de 15 anos da filha Sophia, tema Neon Elegance.',
    createdAt: '2026-11-12',
  },
  {
    id: 'cli-3',
    name: 'Nexus Tech Brasil Ltda',
    document: '42819304000155',
    email: 'eventos@nexustech.com.br',
    phone: '+5511976208831',
    city: 'São Paulo - SP',
    tag: 'Corporativo',
    notes: 'Confraternização anual + premiação de metas Q4.',
    createdAt: '2026-11-18',
  },
  {
    id: 'cli-4',
    name: 'Lucas & Beatriz Alencar',
    document: '11144477735',
    email: 'beatriz.alencar@outlook.com',
    phone: '+5521992017744',
    city: 'Campinas - SP',
    tag: 'VIP',
    notes: 'Bodas de Prata com buffet vegetariano opcional.',
    createdAt: '2026-11-24',
  },
];

export const DEMO_EVENTS: FestaEvent[] = [
  {
    id: 'evt-1',
    protocol: 'FF-2026-104',
    title: 'Casamento Camila & Rafael',
    category: 'Casamento',
    clientId: 'cli-1',
    clientName: 'Camila & Rafael Mendes',
    hallId: 'hall-1',
    hallName: 'Salão Cristal Imperial',
    date: '2026-12-12',
    startTime: '18:00',
    endTime: '02:00',
    guests: 200,
    stage: 'Confirmado',
    items: [
      { catalogId: 'cat-1', name: 'Buffet Gastronômico Clássico', pricingType: 'per_guest', unitPrice: 165, subtotal: 33000 },
      { catalogId: 'cat-2', name: 'Open Bar Signature & Drinks', pricingType: 'per_guest', unitPrice: 68, subtotal: 13600 },
      { catalogId: 'cat-3', name: 'Decoração Floral Premium', pricingType: 'fixed', unitPrice: 4900, subtotal: 4900 },
    ],
    totalAmount: 60000,
    depositPercent: 30,
    installmentsCount: 4,
    contractSigned: true,
    checklist: [
      { id: 'ck-1', title: 'Degustação do cardápio aprovada', assignee: 'Chef Paulo', done: true },
      { id: 'ck-2', title: 'Layout de mesas e pista enviado', assignee: 'Decoradora Ana', done: true },
      { id: 'ck-3', title: 'Lista final de convidados (RSVP)', assignee: 'Cerimonial', done: false },
    ],
    notes: 'Sinal liquidado via PIX Mercado Pago.',
    createdAt: '2026-11-05',
  },
  {
    id: 'evt-2',
    protocol: 'FF-2026-105',
    title: '15 Anos Sophia Ferreira',
    category: '15 Anos',
    clientId: 'cli-2',
    clientName: 'Helena Costa Ferreira',
    hallId: 'hall-2',
    hallName: 'Jardim Botânico Pergolado',
    date: '2026-12-19',
    startTime: '20:00',
    endTime: '02:00',
    guests: 130,
    stage: 'Sinal Pendente',
    items: [
      { catalogId: 'cat-1', name: 'Buffet Gastronômico Clássico', pricingType: 'per_guest', unitPrice: 165, subtotal: 21450 },
      { catalogId: 'cat-4', name: 'DJ, Som & Pista de LED', pricingType: 'fixed', unitPrice: 3200, subtotal: 3200 },
    ],
    totalAmount: 30850,
    depositPercent: 30,
    installmentsCount: 3,
    contractSigned: false,
    checklist: [
      { id: 'ck-4', title: 'Confirmar pagamento do sinal PIX', assignee: 'Financeiro', done: false },
      { id: 'ck-5', title: 'Definir playlist da valsa', assignee: 'DJ Marcos', done: false },
    ],
    notes: 'Cobrança PIX enviada pelo WhatsApp.',
    createdAt: '2026-11-12',
  },
  {
    id: 'evt-3',
    protocol: 'FF-2026-106',
    title: 'Premiação Nexus Tech Q4',
    category: 'Corporativo',
    clientId: 'cli-3',
    clientName: 'Nexus Tech Brasil Ltda',
    hallId: 'hall-3',
    hallName: 'Rooftop Lumière Lounge',
    date: '2026-12-09',
    startTime: '19:00',
    endTime: '23:30',
    guests: 95,
    stage: 'Confirmado',
    items: [
      { catalogId: 'cat-1', name: 'Buffet Gastronômico Clássico', pricingType: 'per_guest', unitPrice: 165, subtotal: 15675 },
      { catalogId: 'cat-2', name: 'Open Bar Signature & Drinks', pricingType: 'per_guest', unitPrice: 68, subtotal: 6460 },
    ],
    totalAmount: 26935,
    depositPercent: 30,
    installmentsCount: 2,
    contractSigned: true,
    checklist: [
      { id: 'ck-6', title: 'Testar projetor e microfone sem fio', assignee: 'Técnico TI', done: true },
      { id: 'ck-7', title: 'Placas de homenagem na recepção', assignee: 'Recepção', done: false },
    ],
    notes: 'Nota fiscal emitida.',
    createdAt: '2026-11-18',
  },
  {
    id: 'evt-4',
    protocol: 'FF-2026-107',
    title: 'Bodas de Prata Alencar',
    category: 'Aniversário',
    clientId: 'cli-4',
    clientName: 'Lucas & Beatriz Alencar',
    hallId: 'hall-1',
    hallName: 'Salão Cristal Imperial',
    date: '2027-01-16',
    startTime: '13:00',
    endTime: '19:00',
    guests: 140,
    stage: 'Orçamento Enviado',
    items: [
      { catalogId: 'cat-1', name: 'Buffet Gastronômico Clássico', pricingType: 'per_guest', unitPrice: 165, subtotal: 23100 },
      { catalogId: 'cat-3', name: 'Decoração Floral Premium', pricingType: 'fixed', unitPrice: 4900, subtotal: 4900 },
    ],
    totalAmount: 36500,
    depositPercent: 30,
    installmentsCount: 4,
    contractSigned: false,
    checklist: [
      { id: 'ck-8', title: 'Validar opções vegetarianas do menu', assignee: 'Chef Paulo', done: false },
    ],
    notes: 'Aguardando retorno após envio do cardápio PDF.',
    createdAt: '2026-11-24',
  },
];

export const DEMO_INSTALLMENTS: Installment[] = [
  {
    id: 'ins-1',
    eventId: 'evt-1',
    label: 'Sinal de Reserva (30%)',
    dueDate: '2026-11-08',
    amount: 18000,
    status: 'Liquidado',
    pixTxId: 'MPFF2026104SINAL',
    paidAt: '2026-11-07 14:22',
  },
  {
    id: 'ins-2',
    eventId: 'evt-1',
    label: 'Parcela 1/3',
    dueDate: '2026-12-05',
    amount: 14000,
    status: 'Aguardando',
  },
  {
    id: 'ins-3',
    eventId: 'evt-2',
    label: 'Sinal de Reserva (30%)',
    dueDate: '2026-12-03',
    amount: 9255,
    status: 'Aguardando',
  },
  {
    id: 'ins-4',
    eventId: 'evt-3',
    label: 'Sinal de Reserva (30%)',
    dueDate: '2026-11-20',
    amount: 8080.5,
    status: 'Liquidado',
    pixTxId: 'MPFF2026106SINAL',
    paidAt: '2026-11-19 10:05',
  },
];

export const DEMO_TEMPLATES: MessageTemplate[] = [
  {
    id: 'tpl-1',
    name: 'Envio de Orçamento + Cardápio',
    trigger: 'Orçamento',
    content: '{Olá|Oi} {{nome_cliente}}! 🎉 Preparamos o orçamento do evento *{{nome_evento}}* para {{convidados}} convidados no valor de *{{valor_total}}*. Posso enviar a cobrança PIX do sinal para garantir sua data?',
  },
  {
    id: 'tpl-2',
    name: 'Cobrança PIX Sinal de Reserva',
    trigger: 'Cobrança PIX',
    content: '{Olá|Oi} {{nome_cliente}}, segue seu código PIX para confirmação da data do evento *{{nome_evento}}* ({{valor_sinal}}). Assim que compensar, a reserva é confirmada automaticamente!',
  },
  {
    id: 'tpl-3',
    name: 'Resumo do Checklist Pré-Evento',
    trigger: 'Checklist',
    content: '✨ Atualização do seu evento *{{nome_evento}}*: {{concluidos}} de {{total_itens}} itens do checklist já foram concluídos pela nossa equipe!',
  },
];

export const DEMO_LOGS: MessageLog[] = [
  {
    id: 'log-1',
    timestamp: '01/12 04:55',
    recipientName: 'Camila & Rafael Mendes',
    phoneOrEmail: '+5511998421102',
    channel: 'WhatsApp',
    direction: 'Enviada',
    status: 'Lida',
    trigger: 'Checklist',
    preview: '✨ Atualização do seu evento Casamento Camila & Rafael: 2 de 3 itens concluídos!',
  },
  {
    id: 'log-2',
    timestamp: '01/12 04:40',
    recipientName: 'Helena Costa Ferreira',
    phoneOrEmail: '+5511987114409',
    channel: 'WhatsApp',
    direction: 'Enviada',
    status: 'Entregue',
    trigger: 'Cobrança PIX',
    preview: 'QR Code PIX (R$ 9.255,00) + Copia e Cola enviado para 15 Anos Sophia Ferreira.',
  },
  {
    id: 'log-3',
    timestamp: '30/11 22:15',
    recipientName: 'Lead Instagram #882',
    phoneOrEmail: '+5511991234455',
    channel: 'WhatsApp',
    direction: 'Enviada',
    status: 'Anti-Ban',
    trigger: 'Campanha Massa',
    preview: 'Envio postergado automaticamente pela Janela de Silêncio (21h–08h).',
    antiBanReason: 'Janela de Silêncio Noturna ativa',
  },
  {
    id: 'log-4',
    timestamp: '30/11 17:10',
    recipientName: 'Lucas & Beatriz Alencar',
    phoneOrEmail: 'beatriz.alencar@outlook.com',
    channel: 'SMTP',
    direction: 'Enviada',
    status: 'Entregue',
    trigger: 'Orçamento',
    preview: 'E-mail HTML com proposta Bodas de Prata Alencar e link do cardápio.',
  },
];

export const DEMO_KNOWLEDGE: KnowledgeArticle[] = [
  {
    id: 'kb-1',
    title: 'Política de Sinal e Cancelamento',
    category: 'Financeiro',
    content: 'A reserva da data exige sinal de 30% via PIX Mercado Pago. O saldo pode ser parcelado até 15 dias antes do evento.',
    updatedAt: '2026-11-20',
  },
  {
    id: 'kb-2',
    title: 'Horários de Montagem e Som',
    category: 'Operação',
    content: 'Fornecedores externos podem acessar o salão 4h antes do início. Som com limite acústico após 02h no Salão Cristal e 23h no Jardim.',
    updatedAt: '2026-11-25',
  },
  {
    id: 'kb-3',
    title: 'Degustação para Noivos e Debutantes',
    category: 'Buffet',
    content: 'Eventos acima de 100 convidados têm direito a degustação gratuita para até 4 pessoas após confirmação do sinal.',
    updatedAt: '2026-11-28',
  },
];
