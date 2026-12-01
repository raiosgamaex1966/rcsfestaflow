import React, { useState } from 'react';
import { Bot, Send, Copy, BookOpen, Package, Sparkles, CheckCircle2, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatBRL, formatDateBR } from '../utils/validators';

export const FluxoIaPage: React.FC = () => {
  const {
    aiConfig,
    evolution,
    halls,
    catalog,
    events,
    knowledge,
    updateAiConfig,
    addKnowledge,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<'pipeline' | 'catalogo' | 'conhecimento'>('pipeline');
  const [simInput, setSimInput] = useState('Oi! Quero fazer um casamento para 150 convidados em janeiro de 2027. Quanto fica?');
  const [simChat, setSimChat] = useState<{ role: 'user' | 'ai'; text: string; nodeTrace?: string }[]>([
    {
      role: 'ai',
      text: aiConfig.welcomeMessage,
      nodeTrace: '01. TRIGGER → 02. CONTEXT → 03. AI OPENAI',
    },
  ]);

  const [kbTitle, setKbTitle] = useState('');
  const [kbCat, setKbCat] = useState('Financeiro');
  const [kbContent, setKbContent] = useState('');

  const runSimulator = (e: React.FormEvent) => {
    e.preventDefault();
    const q = simInput.trim();
    if (!q) return;
    const lower = q.toLowerCase();

    const handoff = aiConfig.humanHandoffKeywords.some((kw) => lower.includes(kw.toLowerCase()));
    if (handoff) {
      setSimChat((prev) => [
        ...prev,
        { role: 'user', text: q },
        {
          role: 'ai',
          text: 'Entendi! Vou transferir seu atendimento agora mesmo para um de nossos consultores humanos para tratar essa solicitação especial.',
          nodeTrace: '01. TRIGGER → 03. AI (Transbordo Humano) → 05. REPLY',
        },
      ]);
      setSimInput('');
      return;
    }

    const guestMatch = q.match(/(\d{2,3})\s*(convidados|pessoas|pax)?/i);
    const guests = guestMatch ? Number(guestMatch[1]) : 120;
    const hall = halls[0];
    const buffet = catalog.find((c) => c.pricingType === 'per_guest');
    const estimative = (hall?.basePrice ?? 6500) + (buffet ? buffet.price * guests : 165 * guests);

    const occupiedDates = events
      .filter((ev) => ev.stage === 'Confirmado')
      .map((ev) => formatDateBR(ev.date))
      .join(', ');

    const kbMatch = knowledge.find(
      (k) => lower.includes(k.category.toLowerCase()) || lower.includes('sinal') || lower.includes('degustação')
    );

    const reply = kbMatch
      ? `Sobre *${kbMatch.title}*: ${kbMatch.content}`
      : `Perfeito! Para ${guests} convidados no *${hall?.name ?? 'Salão Principal'}* com ${
          buffet?.name ?? 'Buffet Completo'
        }, o investimento estimado parte de *${formatBRL(estimative)}* (sinal de 30% via PIX para reservar a data). Datas já confirmadas na agenda: ${
          occupiedDates || 'nenhuma indisponibilidade'
        }. Qual é o seu nome completo para eu gerar o orçamento no CRM?`;

    setSimChat((prev) => [
      ...prev,
      { role: 'user', text: q },
      {
        role: 'ai',
        text: reply,
        nodeTrace: '01. TRIGGER → 02. CONTEXT (Catálogo + Agenda) → 03. AI OPENAI → 04. ACTION CRM → 05. REPLY',
      },
    ]);
    setSimInput('');
  };

  const nodes = [
    {
      tag: '01 · TRIGGER',
      title: 'Webhook Evolution',
      desc: 'Recebe messages.upsert, sanitiza +55 e resolve JIDs v1/v2 (@lid).',
    },
    {
      tag: '02 · CONTEXT',
      title: 'Catálogo & Agenda',
      desc: `Carrega ${halls.length} salões, ${catalog.length} itens e ${knowledge.length} artigos KB.`,
    },
    {
      tag: '03 · AI OPENAI',
      title: `Modelo ${aiConfig.model}`,
      desc: `Temp ${aiConfig.temperature} · Tom ${aiConfig.tone}.`,
    },
    {
      tag: '04 · ACTION CRM',
      title: 'Orçamento Automático',
      desc: 'Registra cliente, abre demanda na Triagem e prepara sinal PIX.',
    },
    {
      tag: '05 · REPLY',
      title: 'Resposta WhatsApp',
      desc: `Devolve protocolo pela instância ${evolution.instanceName}.`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Webhook URL + Toggle */}
      <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold">Agente IA OpenAI · Webhook Evolution API</div>
            <div className="mono text-[11px] text-[var(--muted)] break-all sm:truncate sm:max-w-md">
              {evolution.webhookUrl}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(evolution.webhookUrl);
              pushToast({ title: 'URL do Webhook copiada', description: 'Cole em MESSAGES_UPSERT na Evolution API.', tone: 'good' });
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--card-2)] text-xs font-bold"
          >
            <Copy className="w-3.5 h-3.5" /> Copiar Webhook
          </button>
          <button
            type="button"
            onClick={() => updateAiConfig({ enabled: !aiConfig.enabled })}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold text-white ${
              aiConfig.enabled ? 'bg-[var(--good)]' : 'bg-[var(--muted)]'
            }`}
          >
            {aiConfig.enabled ? 'Agente Ativo' : 'Pausado'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'pipeline', label: 'Pipeline (5 Nós) & Simulador ao Vivo' },
            { id: 'catalogo', label: 'Serviços & Taxas Injetados' },
            { id: 'conhecimento', label: `Base de Conhecimento (${knowledge.length})` },
          ] as const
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

      {tab === 'pipeline' && (
        <div className="space-y-5">
          {/* 5 Nós */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {nodes.map((n) => (
              <div key={n.tag} className="bento-card p-4 flex flex-col justify-between gap-2">
                <div>
                  <span className="mono text-[10px] font-extrabold text-[var(--accent)]">{n.tag}</span>
                  <h3 className="text-sm font-extrabold mt-1">{n.title}</h3>
                  <p className="text-[11.5px] text-[var(--muted)] mt-1 leading-relaxed">{n.desc}</p>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-[var(--good)]">
                  <CheckCircle2 className="w-3 h-3" /> Conectado
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Config OpenAI */}
            <div className="lg:col-span-5 bento-card p-5 space-y-3">
              <h3 className="text-sm font-extrabold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent)]" /> Parâmetros do Nó 03 · OpenAI
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Modelo</label>
                  <select
                    value={aiConfig.model}
                    onChange={(e) => updateAiConfig({ model: e.target.value as 'gpt-4o-mini' | 'gpt-4o' })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
                  >
                    <option value="gpt-4o-mini">gpt-4o-mini</option>
                    <option value="gpt-4o">gpt-4o</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Temperatura ({aiConfig.temperature})</label>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={aiConfig.temperature}
                    onChange={(e) => updateAiConfig({ temperature: Number(e.target.value) })}
                    className="w-full mt-2 accent-[var(--accent)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Tom de Voz</label>
                <select
                  value={aiConfig.tone}
                  onChange={(e) => updateAiConfig({ tone: e.target.value as typeof aiConfig.tone })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
                >
                  <option value="Acolhedor & Sofisticado">Acolhedor & Sofisticado</option>
                  <option value="Objetivo & Comercial">Objetivo & Comercial</option>
                  <option value="Descontraído & Festivo">Descontraído & Festivo</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">System Prompt</label>
                <textarea
                  rows={4}
                  value={aiConfig.systemPrompt}
                  onChange={(e) => updateAiConfig({ systemPrompt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs outline-none"
                />
              </div>
            </div>

            {/* Validador Técnico / Simulador ao Vivo */}
            <div className="lg:col-span-7 bento-card p-5 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold">Simulador ao Vivo (Validador Técnico do Agente IA)</h3>
                <p className="text-xs text-[var(--muted)]">
                  Teste perguntas reais usando seu catálogo, salões e regras sem disparar mensagens no WhatsApp.
                </p>
              </div>

              <div className="h-64 overflow-y-auto space-y-3 p-3 rounded-2xl bg-[var(--card-2)] border border-[var(--line)]">
                {simChat.map((m, i) => (
                  <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-[var(--noir)] text-white'
                          : 'bg-[var(--card)] border border-[var(--line)]'
                      }`}
                    >
                      {m.text}
                    </div>
                    {m.nodeTrace && (
                      <span className="mono text-[10px] text-[var(--muted)] mt-1 px-1">{m.nodeTrace}</span>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={runSimulator} className="flex gap-2">
                <input
                  value={simInput}
                  onChange={(e) => setSimInput(e.target.value)}
                  placeholder="Digite uma pergunta de cliente (ex.: sinal, 150 convidados, falar com gerente)..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-xs outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <Send className="w-3.5 h-3.5" /> Testar
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {tab === 'catalogo' && (
        <div className="bento-card p-6 space-y-3">
          <h3 className="text-sm font-extrabold flex items-center gap-2">
            <Package className="w-4 h-4 text-[var(--accent)]" /> Contexto Injetado no Nó 02 (Salões + Catálogo)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {halls.map((h) => (
              <div key={h.id} className="p-3.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] flex justify-between">
                <div>
                  <div className="text-xs font-extrabold">{h.name}</div>
                  <div className="text-[11px] text-[var(--muted)]">Até {h.capacity} convidados</div>
                </div>
                <span className="mono text-xs font-extrabold text-[var(--accent)]">{formatBRL(h.basePrice)}</span>
              </div>
            ))}
            {catalog.filter((c) => c.price > 0).map((c) => (
              <div key={c.id} className="p-3.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] flex justify-between">
                <div>
                  <div className="text-xs font-extrabold">{c.name}</div>
                  <div className="text-[11px] text-[var(--muted)]">{c.category}</div>
                </div>
                <span className="mono text-xs font-extrabold">
                  {formatBRL(c.price)} {c.pricingType === 'per_guest' ? '/pax' : 'fixo'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'conhecimento' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            {knowledge.map((k) => (
              <div key={k.id} className="bento-card p-5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[var(--accent)]" /> {k.title}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--card-2)]">{k.category}</span>
                </div>
                <p className="text-xs text-[var(--muted)] leading-relaxed">{k.content}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!kbTitle.trim() || !kbContent.trim()) return;
              addKnowledge({ title: kbTitle, category: kbCat, content: kbContent });
              setKbTitle('');
              setKbContent('');
            }}
            className="lg:col-span-5 bento-card p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Plus className="w-4 h-4 text-[var(--accent)]" /> Novo Artigo na Base IA
            </h3>
            <input
              required
              value={kbTitle}
              onChange={(e) => setKbTitle(e.target.value)}
              placeholder="Título da regra ou dúvida frequente"
              className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <input
              value={kbCat}
              onChange={(e) => setKbCat(e.target.value)}
              placeholder="Categoria (ex.: Financeiro, Buffet)"
              className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <textarea
              required
              rows={4}
              value={kbContent}
              onChange={(e) => setKbContent(e.target.value)}
              placeholder="Conteúdo que o Agente OpenAI deve responder..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Salvar na Base de Conhecimento
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
