import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Plus, ArrowUpRight, Calendar, TrendingUp, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatBRL, formatDateBR } from '../utils/validators';

export const OverviewPage: React.FC = () => {
  const { events, installments, halls, logs, antiBan, setRoute } = useApp();
  const gridRef = useRef<HTMLDivElement>(null);
  const [sparkRange, setSparkRange] = useState<'30d' | '7d'>('30d');

  useEffect(() => {
    if (!gridRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.bento-anim', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, gridRef);
    return () => ctx.revert();
  }, []);

  const totalContracted = events.reduce((acc, e) => acc + e.totalAmount, 0);
  const totalPaidPix = installments.filter((i) => i.status === 'Liquidado').reduce((acc, i) => acc + i.amount, 0);
  const totalPendingPix = installments.filter((i) => i.status === 'Aguardando').reduce((acc, i) => acc + i.amount, 0);
  const pixProgress = totalPaidPix + totalPendingPix > 0 ? Math.round((totalPaidPix / (totalPaidPix + totalPendingPix)) * 100) : 0;

  const confirmedCount = events.filter((e) => e.stage === 'Confirmado' || e.stage === 'Realizado').length;
  const activeCount = events.filter((e) => e.stage !== 'Realizado').length;

  const heroBars = [
    { label: 'Jul', pct: 48 },
    { label: 'Ago', pct: 62 },
    { label: 'Set', pct: 55 },
    { label: 'Out', pct: 74 },
    { label: 'Nov', pct: 86 },
    { label: 'Dez', pct: 100, projected: true },
  ];

  const categories = ['Casamento', '15 Anos', 'Corporativo', 'Aniversário', 'Infantil'] as const;
  const mixStats = categories.map((cat) => {
    const count = events.filter((e) => e.category === cat).length;
    const pct = events.length > 0 ? Math.round((count / events.length) * 100) : 0;
    return { cat, count, pct };
  });

  const sparkPoints =
    sparkRange === '30d'
      ? '0,44 24,38 48,40 72,28 96,31 120,18 144,22 168,10 192,14 216,6'
      : '0,36 36,30 72,33 108,20 144,24 180,12 216,8';

  return (
    <div ref={gridRef} className="space-y-5">
      {/* Top Bento Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
        {/* Card Hero na cor --accent */}
        <div
          className="bento-anim xl:col-span-5 rounded-[22px] p-6 text-white shadow-lg flex flex-col justify-between relative overflow-hidden"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-white/80">
                Receita de Eventos Contratada
              </span>
              <div className="mono text-3xl sm:text-4xl font-extrabold tracking-tight mt-1.5">
                {formatBRL(totalContracted)}
              </div>
              <p className="text-xs text-white/80 mt-1">
                {events.length} eventos no funil · Projeção Dezembro com sinal PIX
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('orcamentos')}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
              title="Abrir Orçamentos"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          {/* Gráfico de barras em pílula branca + última barra hachurada */}
          <div className="mt-6 flex items-end justify-between gap-3 h-28 pt-2">
            {heroBars.map((b) => (
              <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div
                  className={`w-full max-w-[32px] rounded-full transition-all ${
                    b.projected ? 'bar-hatched' : 'bg-white/95'
                  }`}
                  style={{ height: `${b.pct}%` }}
                />
                <span className="mono text-[10px] font-bold text-white/85">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 2 Cards com barras segmentadas verticais */}
        <div className="bento-anim xl:col-span-2 bento-card p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-[var(--muted)]">Ocupação / SLA</span>
            <div className="mono text-2xl font-extrabold mt-1">
              {halls.length > 0 ? `${Math.min(100, Math.round((confirmedCount / Math.max(1, halls.length)) * 50))}%` : '0%'}
            </div>
            <p className="text-[11px] text-[var(--muted)] mt-0.5">{confirmedCount} reservas confirmadas</p>
          </div>
          <div className="flex items-end gap-1.5 h-16 mt-4">
            {[65, 80, 50, 90, 75, 95, 85].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-full bg-[var(--good)]/85"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>

        <div className="bento-anim xl:col-span-2 bento-card p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-[var(--muted)]">Eventos Ativos</span>
            <div className="mono text-2xl font-extrabold mt-1">{activeCount}</div>
            <p className="text-[11px] text-[var(--muted)] mt-0.5">Triagem até Confirmado</p>
          </div>
          <div className="flex items-end gap-1.5 h-16 mt-4">
            {[40, 70, 55, 85, 60, 92, 78].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-full"
                style={{ height: `${h}%`, backgroundColor: 'var(--accent)' }}
              />
            ))}
          </div>
        </div>

        {/* Card Financeiro PIX com botão + e barra de progresso */}
        <div className="bento-anim xl:col-span-3 bento-card p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-bold text-[var(--muted)]">Sinal & Parcelas PIX</span>
              <div className="mono text-2xl font-extrabold mt-1">{formatBRL(totalPaidPix)}</div>
              <p className="text-[11px] text-[var(--muted)] mt-0.5">
                Aguardando: <span className="mono font-bold text-[var(--text)]">{formatBRL(totalPendingPix)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('contratos-pix')}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-xs hover:opacity-90 transition"
              style={{ backgroundColor: 'var(--accent)' }}
              title="Gerar cobrança PIX"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-5">
            <div className="flex justify-between text-[11px] font-bold mb-1.5">
              <span>Liquidado</span>
              <span className="mono">{pixProgress}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--card-2)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pixProgress}%`, backgroundColor: 'var(--good)' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Card Noir Sparkline + Mix de Eventos + Anti-Ban */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card Escuro (card-noir) com toggle 30d/7d e sparkline SVG */}
        <div className="bento-anim lg:col-span-4 card-noir p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                Disparos & Atendimentos IA
              </span>
              <div className="mono text-3xl font-extrabold mt-1">
                {sparkRange === '30d' ? antiBan.sentToday + logs.length : antiBan.sentLastHour + 14}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-1 font-semibold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Proteção Anti-Ban 7 camadas ativa</span>
              </div>
            </div>
            <div className="flex bg-white/10 p-1 rounded-xl text-[11px] font-bold">
              {(['30d', '7d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSparkRange(r)}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    sparkRange === r ? 'bg-white text-[#161413]' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <svg viewBox="0 0 216 52" className="w-full h-14 overflow-visible">
              <polyline
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparkPoints}
              />
            </svg>
            <div className="flex items-center justify-between text-[11px] text-white/60 mt-2">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Cota hora: {antiBan.sentLastHour}/{antiBan.limitPerHour}
              </span>
              <button type="button" onClick={() => setRoute('fluxo-ia')} className="underline hover:text-white">
                Abrir Fluxo IA →
              </button>
            </div>
          </div>
        </div>

        {/* Mix de Eventos */}
        <div className="bento-anim lg:col-span-4 bento-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-extrabold">Mix de Eventos</h2>
              <p className="text-xs text-[var(--muted)]">Distribuição por categoria no portfólio</p>
            </div>
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
          </div>
          <div className="space-y-3">
            {mixStats.map((m) => (
              <div key={m.cat}>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>{m.cat}</span>
                  <span className="mono text-[var(--muted)]">
                    {m.count} ({m.pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--card-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${m.pct}%`, backgroundColor: 'var(--accent)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cronograma Gantt Rápido por Salão */}
        <div className="bento-anim lg:col-span-4 bento-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-extrabold">Agenda Gantt por Salão</h2>
              <p className="text-xs text-[var(--muted)]">Próximas datas reservadas</p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('agenda')}
              className="text-xs font-bold text-[var(--accent)] hover:underline"
            >
              Ver agenda →
            </button>
          </div>
          {events.length === 0 ? (
            <div className="text-xs text-[var(--muted)] py-8 text-center">
              Nenhum evento agendado ainda. Crie um orçamento para reservar datas.
            </div>
          ) : (
            <div className="space-y-2.5">
              {events.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[var(--card-2)] border border-[var(--line)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold truncate">{ev.title}</div>
                    <div className="text-[11px] text-[var(--muted)] flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      <span className="mono">{formatDateBR(ev.date)}</span>
                      <span>· {ev.hallName}</span>
                    </div>
                  </div>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        ev.stage === 'Confirmado'
                          ? 'rgba(24, 140, 103, 0.14)'
                          : 'rgba(212, 137, 24, 0.15)',
                      color: ev.stage === 'Confirmado' ? 'var(--good)' : 'var(--warn)',
                    }}
                  >
                    {ev.stage}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
