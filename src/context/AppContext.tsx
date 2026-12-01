import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import QRCode from 'qrcode';
import type {
  AccentPalette,
  AiAgentConfig,
  AntiBanConfig,
  CatalogItem,
  Client,
  EventStage,
  EvolutionConfig,
  FestaEvent,
  Installment,
  KnowledgeArticle,
  MercadoPagoConfig,
  MessageLog,
  MessageTemplate,
  NavRoute,
  SmtpConfig,
  ThemeMode,
  VenueHall,
  WorkspaceRules,
} from '../types';
import {
  CLEAN_RULES,
  DEFAULT_AI_CONFIG,
  DEFAULT_ANTI_BAN,
  DEFAULT_EVOLUTION,
  DEFAULT_MERCADOPAGO,
  DEFAULT_SMTP,
  DEMO_CATALOG,
  DEMO_CLIENTS,
  DEMO_EVENTS,
  DEMO_HALLS,
  DEMO_INSTALLMENTS,
  DEMO_KNOWLEDGE,
  DEMO_LOGS,
  DEMO_RULES,
  DEMO_TEMPLATES,
} from '../data/demoData';
import { buildPixEmvPayload, formatBRL, resolveSpintax, sanitizeBrPhone } from '../utils/validators';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'good' | 'warn' | 'bad' | 'info';
}

interface PersistedState {
  theme: ThemeMode;
  accent: AccentPalette;
  rules: WorkspaceRules;
  halls: VenueHall[];
  catalog: CatalogItem[];
  clients: Client[];
  events: FestaEvent[];
  installments: Installment[];
  templates: MessageTemplate[];
  logs: MessageLog[];
  knowledge: KnowledgeArticle[];
  antiBan: AntiBanConfig;
  evolution: EvolutionConfig;
  mercadoPago: MercadoPagoConfig;
  smtp: SmtpConfig;
  aiConfig: AiAgentConfig;
}

const STORAGE_KEY = 'rcs_festaflow_state_v1';

const ROUTE_LIST: NavRoute[] = [
  'visao-geral',
  'clientes',
  'orcamentos',
  'agenda',
  'contratos-pix',
  'checklists-catalogo',
  'disparos',
  'fluxo-ia',
  'guia',
  'configuracoes',
];

function getRouteFromHash(): NavRoute {
  const hash = window.location.hash.replace(/^#\/?/, '') as NavRoute;
  return ROUTE_LIST.includes(hash) ? hash : 'visao-geral';
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedState;
    }
  } catch {
    // Fallback to demo state
  }
  return {
    theme: 'light',
    accent: 'tangerina',
    rules: DEMO_RULES,
    halls: DEMO_HALLS,
    catalog: DEMO_CATALOG,
    clients: DEMO_CLIENTS,
    events: DEMO_EVENTS,
    installments: DEMO_INSTALLMENTS,
    templates: DEMO_TEMPLATES,
    logs: DEMO_LOGS,
    knowledge: DEMO_KNOWLEDGE,
    antiBan: DEFAULT_ANTI_BAN,
    evolution: DEFAULT_EVOLUTION,
    mercadoPago: DEFAULT_MERCADOPAGO,
    smtp: DEFAULT_SMTP,
    aiConfig: DEFAULT_AI_CONFIG,
  };
}

interface AppContextValue extends PersistedState {
  route: NavRoute;
  setRoute: (r: NavRoute) => void;
  setTheme: (t: ThemeMode) => void;
  setAccent: (a: AccentPalette) => void;
  toasts: ToastItem[];
  pushToast: (t: Omit<ToastItem, 'id'>) => void;
  switchWorkspaceMode: (mode: 'demo' | 'clean', workspaceName?: string) => void;
  addClient: (c: Omit<Client, 'id' | 'createdAt'>) => Client;
  createEventBudget: (payload: {
    title: string;
    category: FestaEvent['category'];
    clientId: string;
    hallId: string;
    date: string;
    startTime: string;
    endTime: string;
    guests: number;
    catalogIds: string[];
    depositPercent: number;
    installmentsCount: number;
    notes: string;
  }) => FestaEvent;
  advanceEventStage: (eventId: string) => void;
  toggleChecklistItem: (eventId: string, itemId: string) => void;
  addCatalogItem: (item: Omit<CatalogItem, 'id'>) => void;
  addHall: (hall: Omit<VenueHall, 'id'>) => void;
  generatePixCharge: (installmentId: string, payerCpf: string, sendWhatsApp?: boolean) => Promise<Installment | null>;
  confirmPixPayment: (installmentId: string) => void;
  dispatchWhatsApp: (params: {
    recipientName: string;
    phone: string;
    message: string;
    trigger: string;
    bypassSilent?: boolean;
  }) => { ok: boolean; status: MessageLog['status']; reason?: string };
  addTemplate: (tpl: Omit<MessageTemplate, 'id'>) => void;
  addKnowledge: (kb: Omit<KnowledgeArticle, 'id' | 'updatedAt'>) => void;
  updateAntiBan: (patch: Partial<AntiBanConfig>) => void;
  updateEvolution: (patch: Partial<EvolutionConfig>) => void;
  updateMercadoPago: (patch: Partial<MercadoPagoConfig>) => void;
  updateSmtp: (patch: Partial<SmtpConfig>) => void;
  updateAiConfig: (patch: Partial<AiAgentConfig>) => void;
  updateRules: (patch: Partial<WorkspaceRules>) => void;
  addSmtpLog: (recipientName: string, email: string, subject: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STAGE_ORDER: EventStage[] = ['Triagem', 'Orçamento Enviado', 'Sinal Pendente', 'Confirmado', 'Realizado'];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [route, setRouteState] = useState<NavRoute>(getRouteFromHash);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((t: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...t, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const setRoute = useCallback((r: NavRoute) => {
    window.location.hash = `#/${r}`;
    setRouteState(r);
  }, []);

  useEffect(() => {
    const onHash = () => setRouteState(getRouteFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', state.accent);
    const applyDark = (isDark: boolean) => {
      root.classList.toggle('dark', isDark);
    };
    if (state.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      applyDark(mq.matches);
      const listener = (e: MediaQueryListEvent) => applyDark(e.matches);
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    }
    applyDark(state.theme === 'dark');
  }, [state.theme, state.accent]);

  const setTheme = (theme: ThemeMode) => setState((s) => ({ ...s, theme }));
  const setAccent = (accent: AccentPalette) => setState((s) => ({ ...s, accent }));

  const switchWorkspaceMode = (mode: 'demo' | 'clean', workspaceName?: string) => {
    if (mode === 'demo') {
      setState((s) => ({
        ...s,
        rules: DEMO_RULES,
        halls: DEMO_HALLS,
        catalog: DEMO_CATALOG,
        clients: DEMO_CLIENTS,
        events: DEMO_EVENTS,
        installments: DEMO_INSTALLMENTS,
        templates: DEMO_TEMPLATES,
        logs: DEMO_LOGS,
        knowledge: DEMO_KNOWLEDGE,
      }));
      pushToast({ title: 'Modo Demonstração ativo', description: 'Dados de exemplo da Villa Lumière carregados.', tone: 'info' });
    } else {
      setState((s) => ({
        ...s,
        rules: { ...CLEAN_RULES, workspaceName: workspaceName?.trim() || 'Meu Espaço de Eventos' },
        halls: [],
        catalog: [],
        clients: [],
        events: [],
        installments: [],
        logs: [],
        knowledge: [],
      }));
      pushToast({ title: 'Workspace 100% Limpo criado', description: 'Agenda, clientes e financeiro zerados para operação real.', tone: 'good' });
    }
  };

  const dispatchWhatsApp = useCallback(
    (params: { recipientName: string; phone: string; message: string; trigger: string; bypassSilent?: boolean }) => {
      const phoneCheck = sanitizeBrPhone(params.phone);
      const now = new Date();
      const timestamp = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const finalMsg = state.antiBan.spintaxEnabled ? resolveSpintax(params.message) : params.message;

      if (!phoneCheck.valid) {
        const log: MessageLog = {
          id: `log-${Date.now()}`,
          timestamp,
          recipientName: params.recipientName,
          phoneOrEmail: params.phone,
          channel: 'WhatsApp',
          direction: 'Enviada',
          status: 'Falha',
          trigger: params.trigger,
          preview: finalMsg.slice(0, 140),
          antiBanReason: phoneCheck.reason,
        };
        setState((s) => ({ ...s, logs: [log, ...s.logs] }));
        return { ok: false, status: 'Falha' as const, reason: phoneCheck.reason };
      }

      const hour = now.getHours();
      const inSilentWindow =
        state.antiBan.enabled &&
        state.antiBan.silentWindowEnabled &&
        !params.bypassSilent &&
        (state.antiBan.silentStartHour > state.antiBan.silentEndHour
          ? hour >= state.antiBan.silentStartHour || hour < state.antiBan.silentEndHour
          : hour >= state.antiBan.silentStartHour && hour < state.antiBan.silentEndHour);

      if (inSilentWindow) {
        const log: MessageLog = {
          id: `log-${Date.now()}`,
          timestamp,
          recipientName: params.recipientName,
          phoneOrEmail: phoneCheck.e164,
          channel: 'WhatsApp',
          direction: 'Enviada',
          status: 'Anti-Ban',
          trigger: params.trigger,
          preview: finalMsg.slice(0, 140),
          antiBanReason: `Janela de silêncio (${state.antiBan.silentStartHour}h–${state.antiBan.silentEndHour}h)`,
        };
        setState((s) => ({ ...s, logs: [log, ...s.logs] }));
        return { ok: false, status: 'Anti-Ban' as const, reason: log.antiBanReason };
      }

      if (state.antiBan.enabled && state.antiBan.sentLastHour >= state.antiBan.limitPerHour) {
        const log: MessageLog = {
          id: `log-${Date.now()}`,
          timestamp,
          recipientName: params.recipientName,
          phoneOrEmail: phoneCheck.e164,
          channel: 'WhatsApp',
          direction: 'Enviada',
          status: 'Anti-Ban',
          trigger: params.trigger,
          preview: finalMsg.slice(0, 140),
          antiBanReason: 'Cota máxima por hora atingida',
        };
        setState((s) => ({ ...s, logs: [log, ...s.logs] }));
        return { ok: false, status: 'Anti-Ban' as const, reason: log.antiBanReason };
      }

      const log: MessageLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp,
        recipientName: params.recipientName,
        phoneOrEmail: phoneCheck.e164,
        channel: 'WhatsApp',
        direction: 'Enviada',
        status: 'Entregue',
        trigger: params.trigger,
        preview: finalMsg.slice(0, 140),
      };
      setState((s) => ({
        ...s,
        logs: [log, ...s.logs],
        antiBan: {
          ...s.antiBan,
          sentLastHour: s.antiBan.sentLastHour + 1,
          sentToday: s.antiBan.sentToday + 1,
        },
      }));
      return { ok: true, status: 'Entregue' as const };
    },
    [state.antiBan]
  );

  const addClient = (c: Omit<Client, 'id' | 'createdAt'>) => {
    const phoneRes = sanitizeBrPhone(c.phone);
    const created: Client = {
      ...c,
      phone: phoneRes.valid ? phoneRes.e164 : c.phone,
      id: `cli-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((s) => ({ ...s, clients: [created, ...s.clients] }));
    if (state.antiBan.events.onNewClient) {
      dispatchWhatsApp({
        recipientName: created.name,
        phone: created.phone,
        message: `Olá ${created.name}! Seu cadastro na ${state.rules.workspaceName} foi confirmado. Em breve enviaremos sua proposta.`,
        trigger: 'Novo Cadastro',
        bypassSilent: true,
      });
    }
    pushToast({ title: 'Cliente cadastrado', description: created.name, tone: 'good' });
    return created;
  };

  const createEventBudget: AppContextValue['createEventBudget'] = (payload) => {
    const client = state.clients.find((c) => c.id === payload.clientId);
    const hall = state.halls.find((h) => h.id === payload.hallId);
    const selectedItems = state.catalog
      .filter((item) => payload.catalogIds.includes(item.id))
      .map((item) => ({
        catalogId: item.id,
        name: item.name,
        pricingType: item.pricingType,
        unitPrice: item.price,
        subtotal: item.pricingType === 'per_guest' ? item.price * payload.guests : item.price,
      }));

    const itemsTotal = selectedItems.reduce((acc, it) => acc + it.subtotal, 0);
    const totalAmount = (hall?.basePrice ?? 0) + itemsTotal;
    const eventId = `evt-${Date.now()}`;
    const protocol = `FF-${new Date().getFullYear()}-${Math.floor(110 + Math.random() * 880)}`;

    const newEvent: FestaEvent = {
      id: eventId,
      protocol,
      title: payload.title,
      category: payload.category,
      clientId: payload.clientId,
      clientName: client?.name ?? 'Cliente',
      hallId: payload.hallId,
      hallName: hall?.name ?? 'Salão',
      date: payload.date,
      startTime: payload.startTime,
      endTime: payload.endTime,
      guests: payload.guests,
      stage: 'Sinal Pendente',
      items: selectedItems,
      totalAmount,
      depositPercent: payload.depositPercent,
      installmentsCount: payload.installmentsCount,
      contractSigned: false,
      checklist: [
        { id: `ck-${Date.now()}-1`, title: 'Confirmar pagamento do sinal PIX', assignee: 'Financeiro', done: false },
        { id: `ck-${Date.now()}-2`, title: 'Assinatura digital do contrato', assignee: 'Comercial', done: false },
        { id: `ck-${Date.now()}-3`, title: 'Alinhamento de layout e cardápio', assignee: 'Produção', done: false },
      ],
      notes: payload.notes,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const depositAmount = Number(((totalAmount * payload.depositPercent) / 100).toFixed(2));
    const remaining = Math.max(0, totalAmount - depositAmount);
    const count = Math.max(1, payload.installmentsCount);
    const perParcel = Number((remaining / count).toFixed(2));

    const newInstallments: Installment[] = [
      {
        id: `ins-${Date.now()}-0`,
        eventId,
        label: `Sinal de Reserva (${payload.depositPercent}%)`,
        dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
        amount: depositAmount,
        status: 'Aguardando',
      },
      ...Array.from({ length: count }).map((_, idx) => ({
        id: `ins-${Date.now()}-${idx + 1}`,
        eventId,
        label: `Parcela ${idx + 1}/${count}`,
        dueDate: new Date(Date.now() + (idx + 1) * 30 * 86400000).toISOString().slice(0, 10),
        amount: perParcel,
        status: 'Aguardando' as const,
      })),
    ];

    setState((s) => ({
      ...s,
      events: [newEvent, ...s.events],
      installments: [...newInstallments, ...s.installments],
    }));

    if (client && state.antiBan.events.onNewEvent) {
      dispatchWhatsApp({
        recipientName: client.name,
        phone: client.phone,
        message: `Olá ${client.name}! Orçamento ${protocol} (${payload.title}) gerado no valor de ${formatBRL(totalAmount)}. Sinal de ${formatBRL(depositAmount)} já disponível.`,
        trigger: 'Novo Orçamento',
        bypassSilent: true,
      });
    }

    pushToast({
      title: `Orçamento ${protocol} criado`,
      description: `Total ${formatBRL(totalAmount)} + sinal e ${count}x parcelas gerados.`,
      tone: 'good',
    });

    return newEvent;
  };

  const advanceEventStage = (eventId: string) => {
    const target = state.events.find((e) => e.id === eventId);
    if (!target) return;
    const idx = STAGE_ORDER.indexOf(target.stage);
    if (idx === -1 || idx >= STAGE_ORDER.length - 1) return;
    const nextStage = STAGE_ORDER[idx + 1];

    setState((s) => ({
      ...s,
      events: s.events.map((ev) => (ev.id === eventId ? { ...ev, stage: nextStage } : ev)),
    }));

    const client = state.clients.find((c) => c.id === target.clientId);
    if (client && state.antiBan.events.onStageAdvance) {
      dispatchWhatsApp({
        recipientName: client.name,
        phone: client.phone,
        message: `Atualização do evento ${target.title} (${target.protocol}): etapa avançada para *${nextStage}*.`,
        trigger: 'Avanço Kanban',
        bypassSilent: true,
      });
    }
    pushToast({ title: `${target.protocol} avançou`, description: `Nova etapa: ${nextStage}`, tone: 'good' });
  };

  const toggleChecklistItem = (eventId: string, itemId: string) => {
    setState((s) => ({
      ...s,
      events: s.events.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              checklist: ev.checklist.map((ck) => (ck.id === itemId ? { ...ck, done: !ck.done } : ck)),
            }
          : ev
      ),
    }));
  };

  const addCatalogItem = (item: Omit<CatalogItem, 'id'>) => {
    setState((s) => ({ ...s, catalog: [{ ...item, id: `cat-${Date.now()}` }, ...s.catalog] }));
    pushToast({ title: 'Item adicionado ao catálogo', description: item.name, tone: 'good' });
  };

  const addHall = (hall: Omit<VenueHall, 'id'>) => {
    setState((s) => ({ ...s, halls: [...s.halls, { ...hall, id: `hall-${Date.now()}` }] }));
    pushToast({ title: 'Salão cadastrado', description: hall.name, tone: 'good' });
  };

  const generatePixCharge = async (installmentId: string, payerCpf: string, sendWhatsApp = true) => {
    const ins = state.installments.find((i) => i.id === installmentId);
    if (!ins) return null;
    const ev = state.events.find((e) => e.id === ins.eventId);
    const client = ev ? state.clients.find((c) => c.id === ev.clientId) : undefined;

    const txId = `MPFF${Date.now().toString().slice(-8)}`;
    const emv = buildPixEmvPayload({
      txId,
      merchantName: state.rules.workspaceName,
      merchantCity: state.rules.city || 'Sao Paulo',
      amount: ins.amount,
      pixKey: `cpf:${payerCpf.replace(/\D/g, '')}`,
    });

    const qrDataUrl = await QRCode.toDataURL(emv, {
      width: 240,
      margin: 2,
      color: { dark: '#161413', light: '#FFFFFF' },
    });

    const updated: Installment = {
      ...ins,
      pixTxId: txId,
      pixCopyPaste: emv,
      pixQrDataUrl: qrDataUrl,
    };

    setState((s) => ({
      ...s,
      installments: s.installments.map((item) => (item.id === installmentId ? updated : item)),
    }));

    if (sendWhatsApp && client) {
      dispatchWhatsApp({
        recipientName: client.name,
        phone: client.phone,
        message: `PIX gerado (${ins.label}) no valor de ${formatBRL(ins.amount)} para ${ev?.title ?? 'seu evento'}. Copia e Cola: ${emv.slice(0, 48)}...`,
        trigger: 'Cobrança PIX',
        bypassSilent: true,
      });
    }

    pushToast({
      title: `PIX ${txId} gerado`,
      description: sendWhatsApp && client ? `QR Code + Copia e Cola enviados para ${client.name}` : 'QR Code pronto para pagamento.',
      tone: 'good',
    });

    return updated;
  };

  const confirmPixPayment = (installmentId: string) => {
    const ins = state.installments.find((i) => i.id === installmentId);
    if (!ins) return;
    const nowStr = new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
    const ev = state.events.find((e) => e.id === ins.eventId);
    const client = ev ? state.clients.find((c) => c.id === ev.clientId) : undefined;

    setState((s) => ({
      ...s,
      installments: s.installments.map((item) =>
        item.id === installmentId ? { ...item, status: 'Liquidado', paidAt: nowStr } : item
      ),
      events: s.events.map((e) =>
        e.id === ins.eventId && e.stage === 'Sinal Pendente' ? { ...e, stage: 'Confirmado' } : e
      ),
    }));

    if (client && state.antiBan.events.onPixConfirmed) {
      dispatchWhatsApp({
        recipientName: client.name,
        phone: client.phone,
        message: `Pagamento PIX de ${formatBRL(ins.amount)} confirmado! Sua data para ${ev?.title ?? 'o evento'} está garantida.`,
        trigger: 'Confirmação PIX',
        bypassSilent: true,
      });
    }

    pushToast({
      title: 'Webhook PIX Liquidado',
      description: `${ins.label} baixada e data reservada automaticamente.`,
      tone: 'good',
    });
  };

  const addTemplate = (tpl: Omit<MessageTemplate, 'id'>) => {
    setState((s) => ({ ...s, templates: [{ ...tpl, id: `tpl-${Date.now()}` }, ...s.templates] }));
    pushToast({ title: 'Modelo salvo', description: tpl.name, tone: 'good' });
  };

  const addKnowledge = (kb: Omit<KnowledgeArticle, 'id' | 'updatedAt'>) => {
    setState((s) => ({
      ...s,
      knowledge: [{ ...kb, id: `kb-${Date.now()}`, updatedAt: new Date().toISOString().slice(0, 10) }, ...s.knowledge],
    }));
    pushToast({ title: 'Artigo adicionado à Base IA', description: kb.title, tone: 'good' });
  };

  const addSmtpLog = (recipientName: string, email: string, subject: string) => {
    const now = new Date();
    const timestamp = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const log: MessageLog = {
      id: `log-${Date.now()}`,
      timestamp,
      recipientName,
      phoneOrEmail: email,
      channel: 'SMTP',
      direction: 'Enviada',
      status: 'Entregue',
      trigger: 'E-mail HTML',
      preview: subject,
    };
    setState((s) => ({ ...s, logs: [log, ...s.logs] }));
    pushToast({ title: 'E-mail HTML enviado via SMTP', description: `Para ${email}`, tone: 'good' });
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        route,
        setRoute,
        setTheme,
        setAccent,
        toasts,
        pushToast,
        switchWorkspaceMode,
        addClient,
        createEventBudget,
        advanceEventStage,
        toggleChecklistItem,
        addCatalogItem,
        addHall,
        generatePixCharge,
        confirmPixPayment,
        dispatchWhatsApp,
        addTemplate,
        addKnowledge,
        updateAntiBan: (patch) => setState((s) => ({ ...s, antiBan: { ...s.antiBan, ...patch } })),
        updateEvolution: (patch) => setState((s) => ({ ...s, evolution: { ...s.evolution, ...patch } })),
        updateMercadoPago: (patch) => setState((s) => ({ ...s, mercadoPago: { ...s.mercadoPago, ...patch } })),
        updateSmtp: (patch) => setState((s) => ({ ...s, smtp: { ...s.smtp, ...patch } })),
        updateAiConfig: (patch) => setState((s) => ({ ...s, aiConfig: { ...s.aiConfig, ...patch } })),
        updateRules: (patch) => setState((s) => ({ ...s, rules: { ...s.rules, ...patch } })),
        addSmtpLog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
