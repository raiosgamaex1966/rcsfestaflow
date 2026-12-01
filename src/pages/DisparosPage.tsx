import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  ShieldCheck,
  Mail,
  Plus,
  Pause,
  Square,
  RotateCcw,
  Eye,
  Code2,
  Users,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolveSpintax, sanitizeBrPhone } from '../utils/validators';

type TabKey = 'modelos' | 'individual' | 'massa' | 'smtp';
type LogFilter = 'Todos' | 'Enviadas' | 'Recebidas' | 'Anti-Ban' | 'Falhas';

export const DisparosPage: React.FC = () => {
  const {
    clients,
    templates,
    logs,
    antiBan,
    smtp,
    dispatchWhatsApp,
    addTemplate,
    addSmtpLog,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<TabKey>('modelos');
  const [logFilter, setLogFilter] = useState<LogFilter>('Todos');

  // Novo Modelo
  const [tplName, setTplName] = useState('');
  const [tplTrigger, setTplTrigger] = useState<'Manual' | 'Orçamento' | 'Cobrança PIX' | 'Checklist' | 'Pós-Evento'>('Manual');
  const [tplContent, setTplContent] = useState('');

  // Disparo Individual
  const [indName, setIndName] = useState(clients[0]?.name ?? '');
  const [indPhone, setIndPhone] = useState(clients[0]?.phone ?? '');
  const [indMsg, setIndMsg] = useState(templates[0]?.content ?? '');

  // Disparo em Massa Anti-Ban
  const [massMsg, setMassMsg] = useState(
    '{Olá|Oi} {{nome_cliente}}! Temos datas especiais disponíveis para dezembro e janeiro. Quer receber nosso cardápio atualizado?'
  );
  const [campaignRunning, setCampaignRunning] = useState(false);
  const [campaignPaused, setCampaignPaused] = useState(false);
  const [campaignIdx, setCampaignIdx] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<number | null>(null);

  // SMTP
  const [smtpToName, setSmtpToName] = useState(clients[0]?.name ?? 'Camila & Rafael');
  const [smtpToEmail, setSmtpToEmail] = useState(clients[0]?.email ?? 'camila.rafael@gmail.com');
  const [smtpSubject, setSmtpSubject] = useState('Proposta Villa Lumière · RCS Festa Flow');
  const [smtpHtml, setSmtpHtml] = useState(smtp.htmlTemplate);
  const [smtpMode, setSmtpMode] = useState<'preview' | 'edit'>('preview');

  useEffect(() => {
    if (!campaignRunning || campaignPaused) return;
    if (campaignIdx >= clients.length) {
      setCampaignRunning(false);
      pushToast({ title: 'Campanha em massa concluída', description: `${clients.length} contatos processados.`, tone: 'good' });
      return;
    }

    if (countdown > 0) {
      timerRef.current = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }

    const contact = clients[campaignIdx];
    const personalized = massMsg.replace(/\{\{nome_cliente\}\}/g, contact.name);
    dispatchWhatsApp({
      recipientName: contact.name,
      phone: contact.phone,
      message: personalized,
      trigger: 'Campanha Massa',
    });

    const nextIdx = campaignIdx + 1;
    setCampaignIdx(nextIdx);
    if (nextIdx < clients.length) {
      const delay = Math.max(2, Math.min(antiBan.delayMinSec, 5)); // Demo-friendly cadence
      setCountdown(delay);
    }
  }, [campaignRunning, campaignPaused, campaignIdx, countdown, clients, massMsg, antiBan.delayMinSec, dispatchWhatsApp, pushToast]);

  const filteredLogs = logs.filter((l) => {
    if (logFilter === 'Todos') return true;
    if (logFilter === 'Enviadas') return l.direction === 'Enviada';
    if (logFilter === 'Recebidas') return l.direction === 'Recebida';
    if (logFilter === 'Anti-Ban') return l.status === 'Anti-Ban';
    if (logFilter === 'Falhas') return l.status === 'Falha';
    return true;
  });

  const phonePreview = sanitizeBrPhone(indPhone);
  const renderedSmtpHtml = smtpHtml
    .replace(/\{\{nome_cliente\}\}/g, smtpToName)
    .replace(/\{\{email_cliente\}\}/g, smtpToEmail)
    .replace(/\{\{nome_evento\}\}/g, 'Casamento Camila & Rafael')
    .replace(/\{\{valor_sinal\}\}/g, 'R$ 18.000,00')
    .replace(/\{\{link_contrato\}\}/g, 'https://festaflow.afcode.com.br/proposta');

  return (
    <div className="space-y-6">
      {/* Barra Anti-Ban Status */}
      <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--good)]/12 text-[var(--good)] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold">Motor Anti-Ban · 7 Camadas / 13 Parâmetros</div>
            <div className="text-xs text-[var(--muted)]">
              Delay {antiBan.delayMinSec}–{antiBan.delayMaxSec}s · Lote {antiBan.batchSize} · Silêncio{' '}
              {antiBan.silentStartHour}h–{antiBan.silentEndHour}h · Spintax {antiBan.spintaxEnabled ? 'ON' : 'OFF'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div>
            <div className="text-[10px] font-bold uppercase text-[var(--muted)]">Cota Hora</div>
            <div className="mono text-xs font-extrabold">
              {antiBan.sentLastHour}/{antiBan.limitPerHour}
            </div>
            <div className="w-24 h-1.5 rounded-full bg-[var(--card-2)] mt-1 overflow-hidden">
              <div
                className="h-full bg-[var(--good)]"
                style={{ width: `${Math.min(100, (antiBan.sentLastHour / antiBan.limitPerHour) * 100)}%` }}
              />
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase text-[var(--muted)]">Cota Dia</div>
            <div className="mono text-xs font-extrabold">
              {antiBan.sentToday}/{antiBan.limitPerDay}
            </div>
            <div className="w-24 h-1.5 rounded-full bg-[var(--card-2)] mt-1 overflow-hidden">
              <div
                className="h-full bg-[var(--accent)]"
                style={{ width: `${Math.min(100, (antiBan.sentToday / antiBan.limitPerDay) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Abas */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'modelos', label: 'Modelos Prontos' },
            { id: 'individual', label: 'Disparo Individual' },
            { id: 'massa', label: 'Disparo em Massa Anti-Ban' },
            { id: 'smtp', label: 'Envio SMTP (E-mail HTML)' },
          ] as { id: TabKey; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === t.id
                ? 'bg-[var(--noir)] text-white'
                : 'bg-[var(--card)] border border-[var(--line)] text-[var(--muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'modelos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            {templates.map((tpl) => (
              <div key={tpl.id} className="bento-card p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold">{tpl.name}</span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--card-2)]">
                    {tpl.trigger}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)] leading-relaxed">{tpl.content}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIndMsg(tpl.content);
                    setTab('individual');
                  }}
                  className="text-xs font-bold text-[var(--accent)] hover:underline"
                >
                  Usar no Disparo Individual →
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!tplName.trim() || !tplContent.trim()) return;
              addTemplate({ name: tplName, trigger: tplTrigger, content: tplContent });
              setTplName('');
              setTplContent('');
            }}
            className="lg:col-span-5 bento-card p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Plus className="w-4 h-4 text-[var(--accent)]" /> Novo Modelo com Spintax
            </h3>
            <input
              required
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="Nome do modelo"
              className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <select
              value={tplTrigger}
              onChange={(e) => setTplTrigger(e.target.value as typeof tplTrigger)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            >
              <option value="Manual">Manual</option>
              <option value="Orçamento">Orçamento</option>
              <option value="Cobrança PIX">Cobrança PIX</option>
              <option value="Checklist">Checklist</option>
              <option value="Pós-Evento">Pós-Evento</option>
            </select>
            <textarea
              required
              rows={4}
              value={tplContent}
              onChange={(e) => setTplContent(e.target.value)}
              placeholder="{Olá|Oi} {{nome_cliente}}! Use {opção1|opção2} para variar mensagens no Anti-Ban."
              className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Salvar Modelo
            </button>
          </form>
        </div>
      )}

      {tab === 'individual' && (
        <div className="bento-card p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[var(--accent)]" /> Disparo Individual (+55)
            </h3>
            <div>
              <label className="block text-xs font-bold mb-1">Selecionar cliente cadastrado</label>
              <select
                onChange={(e) => {
                  const c = clients.find((x) => x.id === e.target.value);
                  if (c) {
                    setIndName(c.name);
                    setIndPhone(c.phone);
                  }
                }}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                value={indName}
                onChange={(e) => setIndName(e.target.value)}
                placeholder="Nome do destinatário"
                className="px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              />
              <input
                value={indPhone}
                onChange={(e) => setIndPhone(e.target.value)}
                placeholder="(11) 99999-1234"
                className="px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
              />
            </div>
            {indPhone && (
              <div className={`text-[11px] font-semibold ${phonePreview.valid ? 'text-[var(--good)]' : 'text-[var(--bad)]'}`}>
                {phonePreview.valid ? `Sanitizado: ${phonePreview.e164}` : phonePreview.reason}
              </div>
            )}
            <textarea
              rows={4}
              value={indMsg}
              onChange={(e) => setIndMsg(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const res = dispatchWhatsApp({
                  recipientName: indName || 'Contato',
                  phone: indPhone,
                  message: indMsg.replace(/\{\{nome_cliente\}\}/g, indName || 'Cliente'),
                  trigger: 'Disparo Individual',
                  bypassSilent: true,
                });
                pushToast({
                  title: res.ok ? 'Mensagem entregue' : `Status: ${res.status}`,
                  description: res.reason ?? `Enviada para ${indName}`,
                  tone: res.ok ? 'good' : 'warn',
                });
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Send className="w-4 h-4" /> Enviar WhatsApp Agora
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--card-2)] border border-[var(--line)] space-y-2">
            <div className="text-xs font-bold text-[var(--muted)]">Pré-visualização Spintax ao vivo</div>
            <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--line)] text-sm leading-relaxed">
              {resolveSpintax(indMsg.replace(/\{\{nome_cliente\}\}/g, indName || 'Cliente'))}
            </div>
          </div>
        </div>
      )}

      {tab === 'massa' && (
        <div className="bento-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent)]" /> Campanha Cadenciada Anti-Ban
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Fila com {clients.length} contato(s) · Pausa automática a cada {antiBan.batchSize} envios
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!campaignRunning ? (
                <button
                  type="button"
                  disabled={clients.length === 0}
                  onClick={() => {
                    setCampaignIdx(0);
                    setCountdown(0);
                    setCampaignPaused(false);
                    setCampaignRunning(true);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  Iniciar Disparo em Massa
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setCampaignPaused((p) => !p)}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--warn)] text-white text-xs font-bold"
                  >
                    <Pause className="w-3.5 h-3.5" /> {campaignPaused ? 'Retomar' : 'Pausar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCampaignRunning(false);
                      setCampaignPaused(false);
                    }}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--bad)] text-white text-xs font-bold"
                  >
                    <Square className="w-3.5 h-3.5" /> Cancelar
                  </button>
                </>
              )}
            </div>
          </div>

          <textarea
            rows={3}
            value={massMsg}
            onChange={(e) => setMassMsg(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
          />

          {campaignRunning && (
            <div className="p-4 rounded-xl bg-[var(--noir)] text-white flex items-center justify-between">
              <span className="text-xs font-bold">
                Processando {campaignIdx}/{clients.length} contatos...
              </span>
              <span className="mono text-xs text-emerald-400 font-bold">
                {campaignPaused ? 'PAUSADO' : `Próximo envio em ${countdown}s`}
              </span>
            </div>
          )}
        </div>
      )}

      {tab === 'smtp' && (
        <div className="bento-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Mail className="w-4 h-4 text-[var(--accent)]" /> Envio SMTP ({smtp.host}:{smtp.port} {smtp.secure})
            </h3>
            <div className="flex gap-1.5 bg-[var(--card-2)] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setSmtpMode('preview')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold ${
                  smtpMode === 'preview' ? 'bg-[var(--noir)] text-white' : 'text-[var(--muted)]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> Pré-visualização
              </button>
              <button
                type="button"
                onClick={() => setSmtpMode('edit')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold ${
                  smtpMode === 'edit' ? 'bg-[var(--noir)] text-white' : 'text-[var(--muted)]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" /> Editar HTML
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              value={smtpToName}
              onChange={(e) => setSmtpToName(e.target.value)}
              placeholder="Nome do cliente"
              className="px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <input
              value={smtpToEmail}
              onChange={(e) => setSmtpToEmail(e.target.value)}
              placeholder="E-mail destino"
              className="px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <input
              value={smtpSubject}
              onChange={(e) => setSmtpSubject(e.target.value)}
              placeholder="Assunto do e-mail"
              className="px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
          </div>

          {smtpMode === 'edit' ? (
            <textarea
              rows={9}
              value={smtpHtml}
              onChange={(e) => setSmtpHtml(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
            />
          ) : (
            <div
              className="p-4 rounded-2xl bg-[var(--card-2)] border border-[var(--line)] overflow-auto"
              dangerouslySetInnerHTML={{ __html: renderedSmtpHtml }}
            />
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => addSmtpLog(smtpToName, smtpToEmail, smtpSubject)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Send className="w-4 h-4" /> Disparar E-mail HTML
            </button>
          </div>
        </div>
      )}

      {/* Auditoria de Mensagens */}
      <div className="bento-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-extrabold">Histórico & Auditoria de Disparos</h3>
          <div className="flex flex-wrap gap-1.5">
            {(['Todos', 'Enviadas', 'Recebidas', 'Anti-Ban', 'Falhas'] as LogFilter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setLogFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-bold ${
                  logFilter === f ? 'bg-[var(--noir)] text-white' : 'bg-[var(--card-2)] text-[var(--muted)]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-2 pr-3">Data/Hora</th>
                <th className="py-2 pr-3">Destinatário</th>
                <th className="py-2 pr-3">Gatilho</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Prévia</th>
                <th className="py-2 text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((l) => (
                <tr key={l.id} className="border-b border-[var(--line)]/60">
                  <td className="py-2.5 pr-3 mono whitespace-nowrap">{l.timestamp}</td>
                  <td className="py-2.5 pr-3">
                    <div className="font-bold">{l.recipientName}</div>
                    <div className="mono text-[10px] text-[var(--muted)]">{l.phoneOrEmail}</div>
                  </td>
                  <td className="py-2.5 pr-3">{l.trigger}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor:
                          l.status === 'Entregue' || l.status === 'Lida'
                            ? 'rgba(24,140,103,0.14)'
                            : l.status === 'Anti-Ban'
                            ? 'rgba(212,137,24,0.15)'
                            : 'rgba(220,38,38,0.14)',
                        color:
                          l.status === 'Entregue' || l.status === 'Lida'
                            ? 'var(--good)'
                            : l.status === 'Anti-Ban'
                            ? 'var(--warn)'
                            : 'var(--bad)',
                      }}
                    >
                      {l.status}
                    </span>
                    {l.antiBanReason && (
                      <div className="text-[10px] text-[var(--muted)] mt-0.5">{l.antiBanReason}</div>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 max-w-xs truncate text-[var(--muted)]">{l.preview}</td>
                  <td className="py-2.5 text-right">
                    {l.channel === 'WhatsApp' && (
                      <button
                        type="button"
                        onClick={() => {
                          dispatchWhatsApp({
                            recipientName: l.recipientName,
                            phone: l.phoneOrEmail,
                            message: l.preview,
                            trigger: 'Reenvio',
                            bypassSilent: true,
                          });
                          pushToast({ title: 'Mensagem reenviada', tone: 'good' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--card-2)] hover:bg-[var(--line)] font-bold"
                      >
                        <RotateCcw className="w-3 h-3" /> Reenviar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
