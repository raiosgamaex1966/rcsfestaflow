import React, { useState } from 'react';
import { UserPlus, Search, Phone, Mail, MapPin, MessageCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Client } from '../types';
import { formatDocument, isValidCnpj, isValidCpf, onlyDigits, sanitizeBrPhone } from '../utils/validators';

export const ClientsPage: React.FC = () => {
  const { clients, events, addClient, dispatchWhatsApp, pushToast } = useApp();
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [document, setDocument] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('São Paulo - SP');
  const [tag, setTag] = useState<Client['tag']>('Noivos');
  const [notes, setNotes] = useState('');

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.phone.includes(query) ||
      c.email.toLowerCase().includes(query.toLowerCase())
  );

  const docDigits = onlyDigits(document);
  const docValid =
    docDigits.length === 11 ? isValidCpf(docDigits) : docDigits.length === 14 ? isValidCnpj(docDigits) : false;
  const phoneCheck = sanitizeBrPhone(phone);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!docValid) {
      pushToast({ title: 'CPF/CNPJ inválido', description: 'Informe um CPF (11 dígitos) ou CNPJ válido.', tone: 'bad' });
      return;
    }
    if (!phoneCheck.valid) {
      pushToast({ title: 'WhatsApp inválido', description: phoneCheck.reason, tone: 'bad' });
      return;
    }
    addClient({ name, document: docDigits, email, phone: phoneCheck.e164, city, tag, notes });
    setName('');
    setDocument('');
    setEmail('');
    setPhone('');
    setNotes('');
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por nome, WhatsApp ou e-mail..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--card)] border border-[var(--line)] text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-95 transition"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <UserPlus className="w-4 h-4" />
          Novo Cliente
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bento-card p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Nome completo / Casal / Empresa *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Mariana & Pedro Silva"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">CPF ou CNPJ (validação módulo 11) *</label>
            <div className="relative">
              <input
                required
                value={document}
                onChange={(e) => setDocument(formatDocument(e.target.value))}
                placeholder="000.000.000-00"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none pr-9"
              />
              {docDigits.length >= 11 && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  {docValid ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--good)]" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-[var(--bad)]" />
                  )}
                </span>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">WhatsApp BR (sanitização +55) *</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(11) 99999-1234"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
            />
            {phone && (
              <span className={`text-[11px] mt-1 block ${phoneCheck.valid ? 'text-[var(--good)]' : 'text-[var(--bad)]'}`}>
                {phoneCheck.valid ? `Padrão E.164: ${phoneCheck.e164}` : phoneCheck.reason}
              </span>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">E-mail *</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cliente@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Perfil / Tag</label>
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value as Client['tag'])}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            >
              <option value="Noivos">Noivos</option>
              <option value="Aniversariante">Aniversariante</option>
              <option value="Corporativo">Corporativo</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Cidade</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
          </div>
          <div className="md:col-span-3 flex items-center justify-between gap-3 pt-1">
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observações sobre o evento ou preferências..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white shrink-0"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Salvar Cliente
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="bento-card p-10 text-center text-sm text-[var(--muted)]">
          Nenhum cliente cadastrado neste workspace. Clique em <strong>Novo Cliente</strong> para começar.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const clientEvents = events.filter((ev) => ev.clientId === c.id);
            return (
              <div key={c.id} className="bento-card p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold">{c.name}</h3>
                      <span className="mono text-[11px] text-[var(--muted)]">{formatDocument(c.document)}</span>
                    </div>
                    <span
                      className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {c.tag}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-[var(--muted)]">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" />
                      <span className="mono text-[var(--text)]">{c.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="truncate">{c.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{c.city}</span>
                    </div>
                  </div>
                  {c.notes && <p className="text-xs text-[var(--muted)] mt-3 line-clamp-2">{c.notes}</p>}
                </div>

                <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[var(--muted)]">
                    {clientEvents.length} evento(s)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const res = dispatchWhatsApp({
                        recipientName: c.name,
                        phone: c.phone,
                        message: `{Olá|Oi} ${c.name}! Tudo bem? Passando para confirmar se podemos agendar uma visita ao nosso espaço esta semana.`,
                        trigger: 'Contato CRM',
                        bypassSilent: true,
                      });
                      pushToast({
                        title: res.ok ? 'WhatsApp enviado' : 'Bloqueado pelo Anti-Ban',
                        description: res.ok ? `Mensagem enviada para ${c.name}` : res.reason,
                        tone: res.ok ? 'good' : 'warn',
                      });
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--card-2)] hover:bg-[var(--line)] text-xs font-bold transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[var(--good)]" />
                    WhatsApp
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
