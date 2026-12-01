import React from 'react';
import { Calendar, Clock, Users, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateBR } from '../utils/validators';

export const AgendaPage: React.FC = () => {
  const { halls, events, setRoute } = useApp();

  const sortedEvents = [...events].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6">
      {/* Gantt por Salão */}
      <div className="bento-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold">Cronograma Gantt por Salão</h2>
            <p className="text-xs text-[var(--muted)]">
              Reservas confirmadas, sinais pendentes e janelas de montagem
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--good)]" /> Confirmado
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--warn)]" /> Sinal Pendente
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--muted)]" /> Orçamento
            </span>
          </div>
        </div>

        {halls.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[var(--card-2)] text-center text-xs text-[var(--muted)]">
            Nenhum salão cadastrado. Vá em <strong>Configurações → Espaço & Regras</strong> para adicionar seus espaços.
          </div>
        ) : (
          <div className="space-y-4">
            {halls.map((hall) => {
              const hallEvents = sortedEvents.filter((e) => e.hallId === hall.id);
              return (
                <div
                  key={hall.id}
                  className="p-4 rounded-2xl bg-[var(--card-2)] border border-[var(--line)] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: hall.color }} />
                      <span className="text-sm font-extrabold">{hall.name}</span>
                    </div>
                    <span className="mono text-xs text-[var(--muted)]">
                      Lotação: {hall.capacity} pax · {hall.openHour}–{hall.closeHour}
                    </span>
                  </div>

                  {hallEvents.length === 0 ? (
                    <div className="text-xs text-[var(--muted)] italic">Nenhuma reserva registrada neste salão.</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {hallEvents.map((ev) => {
                        const isConfirmed = ev.stage === 'Confirmado' || ev.stage === 'Realizado';
                        const isPending = ev.stage === 'Sinal Pendente';
                        const barColor = isConfirmed
                          ? 'var(--good)'
                          : isPending
                          ? 'var(--warn)'
                          : 'var(--muted)';
                        return (
                          <div
                            key={ev.id}
                            className="p-3 rounded-xl bg-[var(--card)] border border-[var(--line)] flex flex-col gap-1.5"
                            style={{ borderLeftWidth: '4px', borderLeftColor: barColor }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="mono text-[11px] font-bold">{formatDateBR(ev.date)}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--card-2)]">
                                {ev.stage}
                              </span>
                            </div>
                            <div className="text-xs font-extrabold truncate">{ev.title}</div>
                            <div className="text-[11px] text-[var(--muted)] flex items-center justify-between">
                              <span className="flex items-center gap-1 mono">
                                <Clock className="w-3 h-3" /> {ev.startTime}–{ev.endTime}
                              </span>
                              <span className="flex items-center gap-1 mono">
                                <Users className="w-3 h-3" /> {ev.guests}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lista Cronológica */}
      <div className="bento-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold">Lista Cronológica de Eventos</h2>
          <button
            type="button"
            onClick={() => setRoute('orcamentos')}
            className="text-xs font-bold text-[var(--accent)] hover:underline"
          >
            + Novo Orçamento
          </button>
        </div>
        <div className="space-y-2.5">
          {sortedEvents.map((ev) => (
            <div
              key={ev.id}
              className="p-3.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-[var(--card)] border border-[var(--line)] text-center min-w-[74px]">
                  <Calendar className="w-3.5 h-3.5 mx-auto text-[var(--accent)]" />
                  <div className="mono text-[11px] font-bold mt-0.5">{formatDateBR(ev.date)}</div>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold truncate">{ev.title}</div>
                  <div className="text-xs text-[var(--muted)] flex items-center gap-2 flex-wrap">
                    <span>{ev.clientName}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {ev.hallName}
                    </span>
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[var(--card)] border border-[var(--line)]">
                {ev.stage}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
