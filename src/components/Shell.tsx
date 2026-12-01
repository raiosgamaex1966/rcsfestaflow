import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  CalendarDays,
  QrCode,
  ClipboardCheck,
  MessageSquareMore,
  Bot,
  BookOpen,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Moon,
  Monitor,
  Sparkles,
  CheckCircle2,
  X,
  PartyPopper,
  Trash2,
  RefreshCw,
  Menu,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AccentPalette, NavRoute, ThemeMode } from '../types';

const ROUTE_META: Record<NavRoute, { title: string; subtitle: string }> = {
  'visao-geral': {
    title: 'Visão Geral',
    subtitle: 'Indicadores Bento, ocupação de salões e cronograma de eventos em tempo real',
  },
  clientes: {
    title: 'Clientes & Aniversariantes',
    subtitle: 'CRM completo com validação de CPF/CNPJ e WhatsApp +55 automático',
  },
  orcamentos: {
    title: 'Orçamentos & Funil',
    subtitle: 'Calculadora automática por convidado/fixo e avanço de etapas com disparo Anti-Ban',
  },
  agenda: {
    title: 'Eventos & Agenda Gantt',
    subtitle: 'Cronograma por salão, reservas confirmadas e sinais pendentes',
  },
  'contratos-pix': {
    title: 'Contratos & PIX Mercado Pago',
    subtitle: 'Parcelas, validação CPF módulo 11, QR Code e baixa automática via webhook',
  },
  'checklists-catalogo': {
    title: 'Checklists & Catálogo',
    subtitle: 'Checklists pré-evento com envio no WhatsApp, pacotes e galeria de mídias/PDF',
  },
  disparos: {
    title: 'Disparos WhatsApp & SMTP',
    subtitle: 'Central de campanhas Anti-Ban (7 camadas / 13 parâmetros), modelos e e-mail HTML',
  },
  'fluxo-ia': {
    title: 'Fluxo IA (5 Nós) & OpenAI',
    subtitle: 'Atendimento automático Evolution API + OpenAI, Simulador ao Vivo e Base de Conhecimento',
  },
  guia: {
    title: 'Guia de Uso Interativo',
    subtitle: 'Manual operacional passo a passo do RCS Festa Flow',
  },
  configuracoes: {
    title: 'Configurações do Sistema',
    subtitle: 'Espaços & Regras, Evolution API, Mercado Pago PIX, SMTP e Aparência',
  },
};

const ACCENT_OPTIONS: { id: AccentPalette; label: string; hex: string }[] = [
  { id: 'tangerina', label: 'Tangerina', hex: '#D94E28' },
  { id: 'esmeralda', label: 'Esmeralda', hex: '#0F766E' },
  { id: 'violeta', label: 'Violeta', hex: '#5B3FD9' },
  { id: 'ambar', label: 'Âmbar', hex: '#B45309' },
];

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    setRoute,
    theme,
    setTheme,
    accent,
    setAccent,
    rules,
    clients,
    events,
    installments,
    logs,
    toasts,
    switchWorkspaceMode,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [cleanModalOpen, setCleanModalOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');

  const pendingPixCount = installments.filter((i) => i.status === 'Aguardando').length;
  const activeEventsCount = events.filter((e) => e.stage !== 'Realizado').length;

  const navItems: { id: NavRoute; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'visao-geral', label: 'Visão Geral', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'clientes', label: 'Clientes', icon: <Users className="w-4 h-4" />, badge: clients.length || undefined },
    { id: 'orcamentos', label: 'Orçamentos', icon: <FileSpreadsheet className="w-4 h-4" />, badge: activeEventsCount || undefined },
    { id: 'agenda', label: 'Eventos & Agenda', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'contratos-pix', label: 'Contratos & PIX', icon: <QrCode className="w-4 h-4" />, badge: pendingPixCount || undefined },
    { id: 'checklists-catalogo', label: 'Checklists & Catálogo', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'disparos', label: 'Disparos WhatsApp', icon: <MessageSquareMore className="w-4 h-4" />, badge: logs.length || undefined },
    { id: 'fluxo-ia', label: 'Fluxo IA & OpenAI', icon: <Bot className="w-4 h-4" /> },
  ];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setProfileOpen(false);
        setCleanModalOpen(false);
        setMobileMenuOpen(false);
      } else if (
        e.key === '[' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName ?? '')
      ) {
        setCollapsed((c) => !c);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { clients: clients.slice(0, 3), events: events.slice(0, 3), routes: [] as NavRoute[] };
    return {
      clients: clients.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)),
      events: events.filter(
        (ev) =>
          ev.title.toLowerCase().includes(q) ||
          ev.protocol.toLowerCase().includes(q) ||
          ev.clientName.toLowerCase().includes(q)
      ),
      routes: (Object.keys(ROUTE_META) as NavRoute[]).filter((r) =>
        ROUTE_META[r].title.toLowerCase().includes(q)
      ),
    };
  }, [searchQuery, clients, events]);

  const meta = ROUTE_META[route];

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)] transition-colors duration-200 overflow-x-hidden">
      {/* Sidebar Escura Retrátil (Desktop) */}
      <aside
        className={`hidden lg:flex sticky top-0 h-screen shrink-0 flex-col justify-between bg-[var(--noir)] text-[#F4F1EC] border-r border-white/10 transition-all duration-200 z-30 ${
          collapsed ? 'w-[76px] px-2.5 py-4' : 'w-[258px] px-3.5 py-4'
        }`}
      >
        <div className="flex flex-col gap-5 overflow-y-auto">
          {/* Logo */}
          <button
            type="button"
            onClick={() => setRoute('visao-geral')}
            className="flex items-center gap-3 px-2 py-1.5 text-left rounded-xl hover:bg-white/5 transition"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-extrabold text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <PartyPopper className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-extrabold text-[15px] tracking-tight leading-tight truncate">
                  RCS Festa Flow
                </div>
                <div className="text-[11px] text-white/60 truncate">{rules.workspaceName}</div>
              </div>
            )}
          </button>

          {/* Menu Principal */}
          <nav className="flex flex-col gap-1" aria-label="Menu principal">
            {navItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRoute(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`group flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all ${
                    active
                      ? 'bg-white text-[#161413] shadow-sm'
                      : 'text-white/75 hover:text-white hover:bg-white/8'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className={active ? 'text-[var(--accent)]' : 'text-white/70 group-hover:text-white'}>
                      {item.icon}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={`mono text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        active ? 'bg-[#161413]/10 text-[#161413]' : 'bg-white/12 text-white/90'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Rodapé Sidebar */}
        <div className="flex flex-col gap-1 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => setRoute('guia')}
            title={collapsed ? 'Guia de Uso' : undefined}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition ${
              route === 'guia'
                ? 'bg-white text-[#161413]'
                : 'text-white/75 hover:text-white hover:bg-white/8'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Guia de Uso</span>}
          </button>
          <button
            type="button"
            onClick={() => setRoute('configuracoes')}
            title={collapsed ? 'Configurações' : undefined}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition ${
              route === 'configuracoes'
                ? 'bg-white text-[#161413]'
                : 'text-white/75 hover:text-white hover:bg-white/8'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Configurações</span>}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-white/55 hover:text-white hover:bg-white/8 transition"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4 shrink-0" /> : <PanelLeftClose className="w-4 h-4 shrink-0" />}
            {!collapsed && <span>Recolher menu</span>}
          </button>
        </div>
      </aside>

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs lg:hidden flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[272px] h-full bg-[var(--noir)] text-[#F4F1EC] p-4 flex flex-col justify-between shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRoute('visao-geral');
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2.5 text-left"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-extrabold text-white"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    <PartyPopper className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-[15px] leading-tight truncate">RCS Festa Flow</div>
                    <div className="text-[11px] text-white/60 truncate">{rules.workspaceName}</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10"
                  aria-label="Fechar menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex flex-col gap-1" aria-label="Menu mobile">
                {navItems.map((item) => {
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setRoute(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all ${
                        active ? 'bg-white text-[#161413]' : 'text-white/75 hover:text-white hover:bg-white/8'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className={active ? 'text-[var(--accent)]' : 'text-white/70'}>{item.icon}</span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`mono text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            active ? 'bg-[#161413]/10 text-[#161413]' : 'bg-white/12 text-white/90'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex flex-col gap-1 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setRoute('guia');
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition ${
                  route === 'guia' ? 'bg-white text-[#161413]' : 'text-white/75 hover:text-white hover:bg-white/8'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Guia de Uso</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoute('configuracoes');
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition ${
                  route === 'configuracoes'
                    ? 'bg-white text-[#161413]'
                    : 'text-white/75 hover:text-white hover:bg-white/8'
                }`}
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>Configurações</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 px-4 py-3 sm:px-6 sm:py-4 bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[var(--card)] border border-[var(--line)] text-[var(--text)] shrink-0"
              aria-label="Abrir menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight truncate">{meta.title}</h1>
                <span
                  className="hidden sm:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {rules.mode === 'demo' ? 'Modo Demo' : 'Workspace Real'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[var(--muted)] truncate mt-0.5">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Busca Global ⌘K */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl bg-[var(--card)] border border-[var(--line)] hover:border-[var(--line-2)] text-xs font-semibold text-[var(--muted)] transition shadow-xs"
              aria-label="Buscar no CRM"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Buscar no CRM...</span>
              <kbd className="hidden sm:inline-block mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--card-2)] border border-[var(--line)]">
                ⌘K
              </kbd>
            </button>

            {/* Pill Sincronizado */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--line)] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[var(--good)] animate-pulse" />
              <span>Sincronizado</span>
              <span className="text-[var(--muted)]">Agora mesmo</span>
            </div>

            {/* Paleta de Destaque */}
            <div className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--line)]">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={`Paleta ${opt.label}`}
                  onClick={() => setAccent(opt.id)}
                  className={`w-4 h-4 rounded-full transition-transform ${
                    accent === opt.id ? 'scale-115 ring-2 ring-offset-2 ring-[var(--text)]/40' : 'opacity-65 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: opt.hex }}
                />
              ))}
            </div>

            {/* Alternador de Tema */}
            <div className="flex items-center p-1 rounded-xl bg-[var(--card)] border border-[var(--line)]">
              {(
                [
                  { id: 'light', icon: <Sun className="w-3.5 h-3.5" />, label: 'Claro' },
                  { id: 'dark', icon: <Moon className="w-3.5 h-3.5" />, label: 'Escuro' },
                  { id: 'system', icon: <Monitor className="w-3.5 h-3.5" />, label: 'Sistema' },
                ] as { id: ThemeMode; icon: React.ReactNode; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={`Tema ${t.label}`}
                  onClick={() => setTheme(t.id)}
                  className={`p-1.5 rounded-lg transition ${
                    theme === t.id
                      ? 'bg-[var(--noir)] text-white'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {t.icon}
                </button>
              ))}
            </div>

            {/* Avatar Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="w-9 h-9 rounded-xl font-extrabold text-xs text-white flex items-center justify-center shadow-xs"
                style={{ backgroundColor: 'var(--accent)' }}
                title="Menu do Workspace"
              >
                FF
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[var(--card)] border border-[var(--line-2)] shadow-xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-[var(--line)]">
                    <div className="text-xs font-extrabold truncate">{rules.workspaceName}</div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {rules.mode === 'demo' ? 'Modo Demonstração ativo' : 'Workspace 100% Limpo'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      switchWorkspaceMode('demo');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 mt-1 rounded-xl text-xs font-semibold hover:bg-[var(--card-2)] text-left"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Explorar Modo Demonstração
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setCleanModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-[var(--card-2)] text-left"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-[var(--good)]" />
                    Criar Workspace 100% Limpo
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 pb-24 sm:p-6 lg:pb-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      {/* Barra Flutuante Mobile */}
      <nav
        aria-label="Navegação rápida mobile"
        className="lg:hidden fixed bottom-3 left-3 right-3 z-40 bg-[var(--noir)]/95 backdrop-blur-md text-white rounded-2xl border border-white/12 shadow-2xl px-2 py-1.5 flex items-center justify-around"
      >
        {(
          [
            { id: 'visao-geral', label: 'Visão', icon: <LayoutDashboard className="w-4 h-4" /> },
            { id: 'orcamentos', label: 'Orçar', icon: <FileSpreadsheet className="w-4 h-4" /> },
            { id: 'contratos-pix', label: 'PIX', icon: <QrCode className="w-4 h-4" /> },
            { id: 'disparos', label: 'Whats', icon: <MessageSquareMore className="w-4 h-4" /> },
          ] as { id: NavRoute; label: string; icon: React.ReactNode }[]
        ).map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setRoute(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold transition ${
                active ? 'bg-white text-[#161413]' : 'text-white/75'
              }`}
            >
              <span className={active ? 'text-[var(--accent)]' : ''}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold text-white/75"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Modal Busca Global ⌘K */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[var(--card)] border border-[var(--line-2)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--line)]">
              <Search className="w-4 h-4 text-[var(--muted)]" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar eventos, protocolos, clientes ou módulos..."
                className="flex-1 bg-transparent outline-none text-sm font-medium"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="text-[var(--muted)] hover:text-[var(--text)]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-3 space-y-3">
              {searchResults.routes.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 mb-1">
                    Módulos
                  </div>
                  {searchResults.routes.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRoute(r);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--card-2)] text-left text-xs font-bold"
                    >
                      <span>{ROUTE_META[r].title}</span>
                      <span className="text-[var(--accent)]">Ir →</span>
                    </button>
                  ))}
                </div>
              )}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 mb-1">
                  Eventos & Orçamentos
                </div>
                {searchResults.events.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-[var(--muted)]">Nenhum evento encontrado.</div>
                ) : (
                  searchResults.events.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        setRoute('orcamentos');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--card-2)] text-left"
                    >
                      <div>
                        <div className="text-xs font-bold">{ev.title}</div>
                        <div className="text-[11px] text-[var(--muted)]">
                          {ev.protocol} · {ev.clientName}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--card-2)]">
                        {ev.stage}
                      </span>
                    </button>
                  ))
                )}
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 mb-1">
                  Clientes
                </div>
                {searchResults.clients.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-[var(--muted)]">Nenhum cliente encontrado.</div>
                ) : (
                  searchResults.clients.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setRoute('clientes');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--card-2)] text-left"
                    >
                      <div>
                        <div className="text-xs font-bold">{c.name}</div>
                        <div className="mono text-[11px] text-[var(--muted)]">{c.phone}</div>
                      </div>
                      <span className="text-[11px] text-[var(--muted)]">{c.tag}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Criar Workspace Limpo */}
      {cleanModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCleanModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[var(--card)] border border-[var(--line-2)] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[var(--accent)]" />
              <h2 className="text-lg font-extrabold">Criar Workspace 100% Limpo</h2>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Nenhum dado fictício é inserido: sua agenda, clientes, catálogo e financeiro começam zerados para operação real do seu espaço de eventos.
            </p>
            <div>
              <label className="block text-xs font-bold mb-1.5">Nome do seu Buffet / Espaço</label>
              <input
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="Ex.: Espaço Jardim das Flores"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCleanModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--card-2)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  switchWorkspaceMode('clean', newWorkspaceName);
                  setCleanModalOpen(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Criar Workspace Zerado
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed bottom-20 lg:bottom-5 right-4 sm:right-5 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-[var(--noir)] text-white shadow-xl border border-white/10"
          >
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{
                color:
                  t.tone === 'good'
                    ? '#34D399'
                    : t.tone === 'warn'
                    ? '#FBBF24'
                    : t.tone === 'bad'
                    ? '#F87171'
                    : '#60A5FA',
              }}
            />
            <div className="min-w-0">
              <div className="text-xs font-bold">{t.title}</div>
              {t.description && <div className="text-[11px] text-white/75 mt-0.5">{t.description}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
