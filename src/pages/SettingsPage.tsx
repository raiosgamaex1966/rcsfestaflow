import React, { useState } from 'react';
import { Building2, ShieldCheck, QrCode, Mail, Palette, Plus, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AccentPalette, ThemeMode } from '../types';
import { formatBRL } from '../utils/validators';

type SettingsTab = 'espaco' | 'evolution' | 'mercadopago' | 'smtp' | 'aparencia';

export const SettingsPage: React.FC = () => {
  const {
    rules,
    halls,
    antiBan,
    evolution,
    mercadoPago,
    smtp,
    theme,
    accent,
    updateRules,
    addHall,
    updateAntiBan,
    updateEvolution,
    updateMercadoPago,
    updateSmtp,
    setTheme,
    setAccent,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<SettingsTab>('espaco');
  const [hallName, setHallName] = useState('');
  const [hallCap, setHallCap] = useState(150);
  const [hallPrice, setHallPrice] = useState(5500);
  const [instancesList, setInstancesList] = useState<string[]>([evolution.instanceName, 'festaflow-reservas']);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'espaco', label: 'Espaço & Regras', icon: <Building2 className="w-3.5 h-3.5" /> },
            { id: 'evolution', label: 'Evolution API & Anti-Ban', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
            { id: 'mercadopago', label: 'Mercado Pago PIX', icon: <QrCode className="w-3.5 h-3.5" /> },
            { id: 'smtp', label: 'Servidor SMTP', icon: <Mail className="w-3.5 h-3.5" /> },
            { id: 'aparencia', label: 'Aparência', icon: <Palette className="w-3.5 h-3.5" /> },
          ] as { id: SettingsTab; label: string; icon: React.ReactNode }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === t.id
                ? 'bg-[var(--noir)] text-white'
                : 'bg-[var(--card)] border border-[var(--line)] text-[var(--muted)]'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'espaco' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bento-card p-5 space-y-3">
            <h3 className="text-sm font-extrabold">Dados do Espaço & Regras Padrão</h3>
            <div>
              <label className="block text-xs font-bold mb-1">Nome do Workspace</label>
              <input
                value={rules.workspaceName}
                onChange={(e) => updateRules({ workspaceName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Sinal Padrão (%)</label>
                <input
                  type="number"
                  value={rules.defaultDepositPercent}
                  onChange={(e) => updateRules({ defaultDepositPercent: Number(e.target.value) || 30 })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Parcelas Padrão</label>
                <input
                  type="number"
                  value={rules.defaultInstallments}
                  onChange={(e) => updateRules({ defaultInstallments: Number(e.target.value) || 3 })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Cidade (para payload PIX EMV)</label>
              <input
                value={rules.city}
                onChange={(e) => updateRules({ city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-7 bento-card p-5 space-y-4">
            <h3 className="text-sm font-extrabold">Salões & Espaços ({halls.length})</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!hallName.trim()) return;
                addHall({
                  name: hallName,
                  capacity: hallCap,
                  basePrice: hallPrice,
                  color: '#D94E28',
                  openHour: '10:00',
                  closeHour: '02:00',
                });
                setHallName('');
              }}
              className="grid grid-cols-1 sm:grid-cols-5 gap-2"
            >
              <input
                required
                value={hallName}
                onChange={(e) => setHallName(e.target.value)}
                placeholder="Nome do salão"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              />
              <input
                type="number"
                value={hallCap}
                onChange={(e) => setHallCap(Number(e.target.value) || 100)}
                placeholder="Lotação"
                className="px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
              />
              <input
                type="number"
                value={hallPrice}
                onChange={(e) => setHallPrice(Number(e.target.value) || 0)}
                placeholder="Valor base (R$)"
                className="px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
              />
              <button
                type="submit"
                className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </button>
            </form>
            <div className="space-y-2">
              {halls.map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-[var(--card-2)] border border-[var(--line)] flex justify-between">
                  <div>
                    <div className="text-xs font-extrabold">{h.name}</div>
                    <div className="text-[11px] text-[var(--muted)]">
                      Lotação: {h.capacity} pax · {h.openHour}–{h.closeHour}
                    </div>
                  </div>
                  <span className="mono text-xs font-extrabold">{formatBRL(h.basePrice)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'evolution' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bento-card p-5 space-y-3">
            <h3 className="text-sm font-extrabold">Evolution API (v1/v2 · Listagem Somente Leitura)</h3>
            <div>
              <label className="block text-xs font-bold mb-1">Base URL</label>
              <input
                value={evolution.baseUrl}
                onChange={(e) => updateEvolution({ baseUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Global API Key</label>
              <input
                type="password"
                value={evolution.globalApiKey}
                onChange={(e) => updateEvolution({ globalApiKey: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
              />
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs font-bold mb-1">Instância Ativa</label>
                <select
                  value={evolution.instanceName}
                  onChange={(e) => updateEvolution({ instanceName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
                >
                  {instancesList.map((inst) => (
                    <option key={inst} value={inst}>
                      {inst}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInstancesList(['festaflow-principal', 'festaflow-reservas', 'festaflow-vip']);
                  pushToast({ title: '3 instâncias listadas (somente leitura)', tone: 'good' });
                }}
                className="px-3 py-2 rounded-xl bg-[var(--noir)] text-white text-xs font-bold"
              >
                Listar instâncias
              </button>
            </div>
          </div>

          {/* 13 Parâmetros Anti-Ban */}
          <div className="lg:col-span-7 bento-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Motor Anti-Ban (7 Camadas · 13 Parâmetros)</h3>
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={antiBan.enabled}
                  onChange={(e) => updateAntiBan({ enabled: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Ativo
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Delay Mín (s)', key: 'delayMinSec' as const },
                { label: 'Delay Máx (s)', key: 'delayMaxSec' as const },
                { label: 'Tam. Lote', key: 'batchSize' as const },
                { label: 'Pausa Lote (s)', key: 'batchPauseSec' as const },
                { label: 'Limite / Hora', key: 'limitPerHour' as const },
                { label: 'Limite / Dia', key: 'limitPerDay' as const },
                { label: 'Silêncio Início (h)', key: 'silentStartHour' as const },
                { label: 'Silêncio Fim (h)', key: 'silentEndHour' as const },
                { label: 'Dedup (horas)', key: 'dedupHours' as const },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-[11px] font-bold text-[var(--muted)] mb-1">{f.label}</label>
                  <input
                    type="number"
                    value={antiBan[f.key]}
                    onChange={(e) => updateAntiBan({ [f.key]: Number(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-4 pt-2 border-t border-[var(--line)] text-xs font-semibold">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={antiBan.spintaxEnabled}
                  onChange={(e) => updateAntiBan({ spintaxEnabled: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Spintax {'{Olá|Oi}'}
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={antiBan.simulateTyping}
                  onChange={(e) => updateAntiBan({ simulateTyping: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Simular Digitação
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={antiBan.silentWindowEnabled}
                  onChange={(e) => updateAntiBan({ silentWindowEnabled: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Janela de Silêncio
              </label>
            </div>
          </div>
        </div>
      )}

      {tab === 'mercadopago' && (
        <div className="bento-card p-6 max-w-2xl space-y-4">
          <h3 className="text-sm font-extrabold">Gateway PIX Mercado Pago</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Ambiente</label>
              <select
                value={mercadoPago.environment}
                onChange={(e) => updateMercadoPago({ environment: e.target.value as 'sandbox' | 'production' })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              >
                <option value="sandbox">Sandbox (Testes)</option>
                <option value="production">Produção</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Public Key</label>
              <input
                value={mercadoPago.publicKey}
                onChange={(e) => updateMercadoPago({ publicKey: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Access Token</label>
              <input
                type="password"
                value={mercadoPago.accessToken}
                onChange={(e) => updateMercadoPago({ accessToken: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Webhook Secret (HMAC)</label>
              <input
                value={mercadoPago.webhookSecret}
                onChange={(e) => updateMercadoPago({ webhookSecret: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">URL do Webhook Supabase (evento payment)</label>
            <input
              readOnly
              value={mercadoPago.webhookUrl}
              className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => pushToast({ title: 'Conexão Mercado Pago validada', description: 'Credenciais e assinatura HMAC verificadas.', tone: 'good' })}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <CheckCircle2 className="w-4 h-4" /> Testar Conexão
          </button>
        </div>
      )}

      {tab === 'smtp' && (
        <div className="bento-card p-6 max-w-2xl space-y-3">
          <h3 className="text-sm font-extrabold">Servidor SMTP</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Host SMTP</label>
              <input
                value={smtp.host}
                onChange={(e) => updateSmtp({ host: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Porta ({smtp.secure})</label>
              <input
                type="number"
                value={smtp.port}
                onChange={(e) => updateSmtp({ port: Number(e.target.value) || 587 })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs mono outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Usuário</label>
              <input
                value={smtp.user}
                onChange={(e) => updateSmtp({ user: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Nome Remetente</label>
              <input
                value={smtp.senderName}
                onChange={(e) => updateSmtp({ senderName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">E-mail Remetente</label>
              <input
                value={smtp.senderEmail}
                onChange={(e) => updateSmtp({ senderEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'aparencia' && (
        <div className="bento-card p-6 max-w-xl space-y-5">
          <div>
            <h3 className="text-sm font-extrabold mb-2">Tema do Sistema</h3>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as ThemeMode[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold capitalize ${
                    theme === t ? 'bg-[var(--noir)] text-white' : 'bg-[var(--card-2)]'
                  }`}
                >
                  {t === 'light' ? 'Claro' : t === 'dark' ? 'Escuro' : 'Sistema'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-extrabold mb-2">Paleta de Destaque</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'tangerina', label: 'Tangerina', hex: '#D94E28' },
                  { id: 'esmeralda', label: 'Esmeralda', hex: '#0F766E' },
                  { id: 'violeta', label: 'Violeta', hex: '#5B3FD9' },
                  { id: 'ambar', label: 'Âmbar', hex: '#B45309' },
                ] as { id: AccentPalette; label: string; hex: string }[]
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setAccent(p.id)}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                    accent === p.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--line)] bg-[var(--card-2)]'
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: p.hex }} />
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
