import React from 'react';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NavRoute } from '../types';

export const GuidePage: React.FC = () => {
  const { setRoute } = useApp();

  const sections: {
    num: string;
    title: string;
    desc: string;
    route: NavRoute;
    cta: string;
  }[] = [
    {
      num: '01',
      title: 'Primeiros Passos: Modo Demo vs. Workspace 100% Limpo',
      desc: 'Explore os gráficos com dados da Villa Lumière Eventos ou clique no avatar (FF) no topo para criar um workspace 100% limpo.',
      route: 'configuracoes',
      cta: 'Abrir Configurações',
    },
    {
      num: '02',
      title: 'Orçamentos Automáticos & Agenda Gantt',
      desc: 'Calcule propostas por convidado + itens fixos, gere sinal + parcelas e acompanhe o cronograma Gantt por salão.',
      route: 'orcamentos',
      cta: 'Montar Orçamento',
    },
    {
      num: '03',
      title: 'Contratos & Cobrança PIX Mercado Pago',
      desc: 'Valide CPF módulo 11, gere QR Code + EMV Copia e Cola e envie automaticamente pelo WhatsApp.',
      route: 'contratos-pix',
      cta: 'Emitir Cobrança PIX',
    },
    {
      num: '04',
      title: 'Checklists Pré-Evento & Catálogo em Nuvem',
      desc: 'Marque itens com a equipe, envie o resumo atualizado no WhatsApp e copie links públicos de cardápios PDF.',
      route: 'checklists-catalogo',
      cta: 'Ver Checklists & Catálogo',
    },
    {
      num: '05',
      title: 'Disparos WhatsApp & Anti-Ban (7 Camadas)',
      desc: 'Sanitização +55 automática, Spintax {Olá|Oi}, janela de silêncio, lotes cadenciados, auditoria e envio SMTP HTML.',
      route: 'disparos',
      cta: 'Central de Disparos',
    },
    {
      num: '06',
      title: 'Fluxo IA (5 Nós) & Agente OpenAI',
      desc: 'Pipeline Trigger → Context → OpenAI → Action CRM → Reply com Simulador ao Vivo e Base de Conhecimento.',
      route: 'fluxo-ia',
      cta: 'Testar Simulador IA',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bento-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span
            className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            Manual Operacional · RCS Festa Flow
          </span>
          <h2 className="text-xl font-extrabold mt-2">Do primeiro orçamento ao PIX confirmado no WhatsApp.</h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Atalhos: <kbd className="mono px-1.5 py-0.5 rounded bg-[var(--card-2)] border border-[var(--line)]">⌘K</kbd> Busca global ·{' '}
            <kbd className="mono px-1.5 py-0.5 rounded bg-[var(--card-2)] border border-[var(--line)]">[</kbd> Recolher menu ·{' '}
            <kbd className="mono px-1.5 py-0.5 rounded bg-[var(--card-2)] border border-[var(--line)]">ESC</kbd> Fechar modais
          </p>
        </div>
        <a
          href="/guia.html"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--noir)] text-white text-xs font-bold hover:opacity-90 transition"
        >
          Abrir Guia Standalone (/guia.html)
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((s) => (
          <div key={s.num} className="bento-card p-5 flex flex-col justify-between gap-4">
            <div>
              <span className="mono text-xs font-extrabold text-[var(--accent)]">MÓDULO {s.num}</span>
              <h3 className="text-sm font-extrabold mt-1">{s.title}</h3>
              <p className="text-xs text-[var(--muted)] mt-1.5 leading-relaxed">{s.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => setRoute(s.route)}
              className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[var(--card-2)] hover:bg-[var(--line)] text-xs font-bold transition"
            >
              <span>{s.cta}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)]" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
