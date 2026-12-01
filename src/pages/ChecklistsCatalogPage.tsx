import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  MessageCircle,
  Plus,
  FileText,
  Image as ImageIcon,
  Copy,
  Package,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CatalogItem } from '../types';
import { formatBRL } from '../utils/validators';

export const ChecklistsCatalogPage: React.FC = () => {
  const {
    events,
    clients,
    catalog,
    toggleChecklistItem,
    addCatalogItem,
    dispatchWhatsApp,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<'checklists' | 'catalogo'>('checklists');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CatalogItem['category']>('Buffet');
  const [pricingType, setPricingType] = useState<CatalogItem['pricingType']>('per_guest');
  const [price, setPrice] = useState(120);
  const [description, setDescription] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');

  const handleAddCatalog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCatalogItem({
      name,
      category,
      pricingType,
      price: category === 'Mídia / PDF' ? 0 : price,
      description,
      mediaUrl: mediaUrl.trim() || undefined,
      mediaType: mediaUrl.endsWith('.pdf') ? 'pdf' : mediaUrl ? 'image' : undefined,
    });
    setName('');
    setDescription('');
    setMediaUrl('');
  };

  const copyLink = (url: string) => {
    navigator.clipboard?.writeText(url);
    pushToast({ title: 'Link público copiado', description: url, tone: 'good' });
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('checklists')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            tab === 'checklists'
              ? 'bg-[var(--noir)] text-white'
              : 'bg-[var(--card)] border border-[var(--line)] text-[var(--muted)]'
          }`}
        >
          Checklists Pré-Evento ({events.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('catalogo')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            tab === 'catalogo'
              ? 'bg-[var(--noir)] text-white'
              : 'bg-[var(--card)] border border-[var(--line)] text-[var(--muted)]'
          }`}
        >
          Catálogo & Mídias PDF ({catalog.length})
        </button>
      </div>

      {tab === 'checklists' ? (
        events.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-[var(--muted)]">
            Nenhum evento com checklist ativo ainda.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {events.map((ev) => {
              const doneCount = ev.checklist.filter((c) => c.done).length;
              const client = clients.find((c) => c.id === ev.clientId);
              return (
                <div key={ev.id} className="bento-card p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="mono text-[11px] font-bold text-[var(--accent)]">{ev.protocol}</span>
                      <h3 className="text-base font-extrabold">{ev.title}</h3>
                      <p className="text-xs text-[var(--muted)]">
                        {doneCount} de {ev.checklist.length} itens concluídos
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!client) return;
                        const summary = ev.checklist
                          .map((c) => `${c.done ? '✅' : '⏳'} ${c.title}`)
                          .join(' | ');
                        const res = dispatchWhatsApp({
                          recipientName: client.name,
                          phone: client.phone,
                          message: `Atualização do checklist (${ev.title}): ${doneCount}/${ev.checklist.length} concluídos. ${summary}`,
                          trigger: 'Checklist',
                          bypassSilent: true,
                        });
                        pushToast({
                          title: res.ok ? 'Resumo enviado no WhatsApp' : 'Bloqueado pelo Anti-Ban',
                          description: res.ok ? `Enviado para ${client.name}` : res.reason,
                          tone: res.ok ? 'good' : 'warn',
                        });
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--good)] text-white text-xs font-bold hover:opacity-90 transition shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Enviar no WhatsApp
                    </button>
                  </div>

                  <div className="space-y-2">
                    {ev.checklist.map((ck) => (
                      <button
                        key={ck.id}
                        type="button"
                        onClick={() => toggleChecklistItem(ev.id, ck.id)}
                        className="w-full p-3 rounded-xl bg-[var(--card-2)] border border-[var(--line)] flex items-center justify-between gap-3 text-left hover:border-[var(--line-2)] transition"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {ck.done ? (
                            <CheckSquare className="w-4 h-4 text-[var(--good)] shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-[var(--muted)] shrink-0" />
                          )}
                          <span className={`text-xs font-semibold truncate ${ck.done ? 'line-through text-[var(--muted)]' : ''}`}>
                            {ck.title}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--card)] text-[var(--muted)] shrink-0">
                          {ck.assignee}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-5">
          {/* Novo Item de Catálogo / Mídia */}
          <form onSubmit={handleAddCatalog} className="bento-card p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold mb-1">Nome do Pacote ou Mídia *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Mesa de Frios ou Cardápio PDF"
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CatalogItem['category'])}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              >
                <option value="Buffet">Buffet</option>
                <option value="Bebidas">Bebidas</option>
                <option value="Decoração">Decoração</option>
                <option value="Estrutura">Estrutura</option>
                <option value="Mídia / PDF">Mídia / PDF</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Cobrança</label>
              <select
                value={pricingType}
                onChange={(e) => setPricingType(e.target.value as CatalogItem['pricingType'])}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              >
                <option value="per_guest">Por Convidado</option>
                <option value="fixed">Valor Fixo</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Valor (R$)</label>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição para o orçamento e Agente IA..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <input
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="URL pública da foto ou cardápio PDF (opcional)"
                className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none"
              />
            </div>
            <button
              type="submit"
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Plus className="w-4 h-4" /> Adicionar
            </button>
          </form>

          {/* Grid do Catálogo */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {catalog.map((item) => (
              <div key={item.id} className="bento-card p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--card-2)]">
                      {item.category}
                    </span>
                    {item.mediaType === 'pdf' ? (
                      <FileText className="w-4 h-4 text-[var(--accent)]" />
                    ) : item.mediaType === 'image' ? (
                      <ImageIcon className="w-4 h-4 text-[var(--good)]" />
                    ) : (
                      <Package className="w-4 h-4 text-[var(--muted)]" />
                    )}
                  </div>
                  <h3 className="text-sm font-extrabold mt-2">{item.name}</h3>
                  <p className="text-xs text-[var(--muted)] mt-1">{item.description}</p>
                </div>

                <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between">
                  {item.price > 0 ? (
                    <span className="mono text-sm font-extrabold text-[var(--accent)]">
                      {formatBRL(item.price)}{' '}
                      <span className="text-[11px] font-normal text-[var(--muted)]">
                        {item.pricingType === 'per_guest' ? '/ convidado' : 'fixo'}
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[var(--good)]">Arquivo em Nuvem</span>
                  )}

                  {item.mediaUrl && (
                    <button
                      type="button"
                      onClick={() => copyLink(item.mediaUrl!)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--card-2)] text-[11px] font-bold hover:bg-[var(--line)] transition"
                    >
                      <Copy className="w-3 h-3" /> Copiar link
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
