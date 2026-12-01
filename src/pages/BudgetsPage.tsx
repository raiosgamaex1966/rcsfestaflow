import React, { useMemo, useState } from 'react';
import { Plus, ChevronRight, Users, Calendar, Calculator, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { EventCategory, EventStage } from '../types';
import { formatBRL, formatDateBR } from '../utils/validators';

const STAGES: ('Todos' | EventStage)[] = [
  'Todos',
  'Triagem',
  'Orçamento Enviado',
  'Sinal Pendente',
  'Confirmado',
  'Realizado',
];

export const BudgetsPage: React.FC = () => {
  const { events, clients, halls, catalog, rules, createEventBudget, advanceEventStage } = useApp();
  const [stageFilter, setStageFilter] = useState<'Todos' | EventStage>('Todos');
  const [showBuilder, setShowBuilder] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('Casamento');
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [hallId, setHallId] = useState(halls[0]?.id ?? '');
  const [date, setDate] = useState('2027-02-20');
  const [startTime, setStartTime] = useState('19:00');
  const [endTime, setEndTime] = useState('02:00');
  const [guests, setGuests] = useState(120);
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<string[]>(
    catalog.filter((c) => c.price > 0).slice(0, 2).map((c) => c.id)
  );
  const [depositPercent, setDepositPercent] = useState(rules.defaultDepositPercent);
  const [installmentsCount, setInstallmentsCount] = useState(rules.defaultInstallments);
  const [notes, setNotes] = useState('');

  const selectedHall = halls.find((h) => h.id === hallId);
  const previewTotal = useMemo(() => {
    const hallCost = selectedHall?.basePrice ?? 0;
    const itemsCost = catalog
      .filter((c) => selectedCatalogIds.includes(c.id))
      .reduce((acc, item) => acc + (item.pricingType === 'per_guest' ? item.price * guests : item.price), 0);
    return hallCost + itemsCost;
  }, [selectedHall, catalog, selectedCatalogIds, guests]);

  const depositValue = (previewTotal * depositPercent) / 100;
  const parcelValue = Math.max(0, previewTotal - depositValue) / Math.max(1, installmentsCount);

  const filtered = stageFilter === 'Todos' ? events : events.filter((e) => e.stage === stageFilter);

  const toggleCatalog = (id: string) => {
    setSelectedCatalogIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !clientId || !hallId) return;
    createEventBudget({
      title,
      category,
      clientId,
      hallId,
      date,
      startTime,
      endTime,
      guests,
      catalogIds: selectedCatalogIds,
      depositPercent,
      installmentsCount,
      notes,
    });
    setTitle('');
    setNotes('');
    setShowBuilder(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Filtros por Etapa + Botão Novo Orçamento */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STAGES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                stageFilter === st
                  ? 'bg-[var(--noir)] text-white'
                  : 'bg-[var(--card)] border border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowBuilder((v) => !v)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="w-4 h-4" />
          Novo Orçamento Automático
        </button>
      </div>

      {/* Calculadora de Orçamento */}
      {showBuilder && (
        <form onSubmit={handleCreate} className="bento-card p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-base font-extrabold">Montagem Rápida de Proposta (Por Convidado + Fixo)</h2>
          </div>

          {clients.length === 0 || halls.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--card-2)] text-xs text-[var(--muted)]">
              Cadastre ao menos 1 cliente (em <strong>Clientes</strong>) e 1 salão (em <strong>Configurações → Espaço & Regras</strong>) para gerar orçamentos.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold mb-1">Título do Evento *</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex.: Casamento Júlia & Mateus"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Cliente *</label>
                  <select
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
                  >
                    <option value="Casamento">Casamento</option>
                    <option value="15 Anos">15 Anos</option>
                    <option value="Corporativo">Corporativo</option>
                    <option value="Aniversário">Aniversário</option>
                    <option value="Infantil">Infantil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Salão / Espaço *</label>
                  <select
                    value={hallId}
                    onChange={(e) => setHallId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
                  >
                    {halls.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({formatBRL(h.basePrice)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Data do Evento</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Horário (Início / Fim)</label>
                  <div className="flex gap-2">
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-2.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
                    />
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-2.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Nº de Convidados</label>
                  <input
                    type="number"
                    min={10}
                    max={1000}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
                  />
                </div>
              </div>

              {/* Itens do Catálogo */}
              <div>
                <div className="text-xs font-bold mb-2">Selecione os Pacotes & Serviços do Catálogo</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {catalog
                    .filter((item) => item.price > 0)
                    .map((item) => {
                      const active = selectedCatalogIds.includes(item.id);
                      const subtotal = item.pricingType === 'per_guest' ? item.price * guests : item.price;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleCatalog(item.id)}
                          className={`p-3.5 rounded-xl border text-left transition flex items-start justify-between gap-2 ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--line)] bg-[var(--card-2)]'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-extrabold">{item.name}</div>
                            <div className="text-[11px] text-[var(--muted)] mt-0.5">
                              {item.pricingType === 'per_guest'
                                ? `${formatBRL(item.price)} / convidado`
                                : 'Valor fixo'}
                            </div>
                            <div className="mono text-xs font-bold mt-1">{formatBRL(subtotal)}</div>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                              active ? 'bg-[var(--accent)] text-white' : 'border border-[var(--line-2)]'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Parcelamento + Resumo */}
              <div className="p-4 rounded-2xl bg-[var(--noir)] text-white flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-white/60">Sinal (%)</label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={depositPercent}
                      onChange={(e) => setDepositPercent(Number(e.target.value) || 30)}
                      className="w-20 mt-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-sm mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-white/60">Parcelas Saldo</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={installmentsCount}
                      onChange={(e) => setInstallmentsCount(Number(e.target.value) || 1)}
                      className="w-20 mt-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-sm mono outline-none"
                    />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-white/60">Total Calculado</div>
                    <div className="mono text-xl font-extrabold">{formatBRL(previewTotal)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-white/60">Sinal + Parcelas</div>
                    <div className="mono text-xs text-emerald-400 font-bold">
                      {formatBRL(depositValue)} + {installmentsCount}x {formatBRL(parcelValue)}
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  Salvar Orçamento & Gerar Parcelas
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Lista de Orçamentos / Eventos */}
      {filtered.length === 0 ? (
        <div className="bento-card p-10 text-center text-sm text-[var(--muted)]">
          Nenhum orçamento nesta etapa.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((ev) => (
            <div key={ev.id} className="bento-card p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--card-2)]">
                        {ev.protocol}
                      </span>
                      <span className="text-[11px] font-bold text-[var(--muted)]">{ev.category}</span>
                    </div>
                    <h3 className="text-base font-extrabold mt-1.5">{ev.title}</h3>
                    <p className="text-xs text-[var(--muted)]">{ev.clientName}</p>
                  </div>
                  <span
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {ev.stage}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--card-2)]">
                    <div className="text-[10px] text-[var(--muted)] flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Data
                    </div>
                    <div className="mono font-bold mt-0.5">{formatDateBR(ev.date)}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--card-2)]">
                    <div className="text-[10px] text-[var(--muted)] flex items-center gap-1">
                      <Users className="w-3 h-3" /> Convidados
                    </div>
                    <div className="mono font-bold mt-0.5">{ev.guests} pax</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--card-2)]">
                    <div className="text-[10px] text-[var(--muted)]">Total</div>
                    <div className="mono font-extrabold text-[var(--accent)] mt-0.5">{formatBRL(ev.totalAmount)}</div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--muted)] truncate">{ev.hallName}</span>
                {ev.stage !== 'Realizado' && (
                  <button
                    type="button"
                    onClick={() => advanceEventStage(ev.id)}
                    className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[var(--noir)] text-white text-xs font-bold hover:opacity-90 transition shrink-0"
                  >
                    Avançar
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
