import React, { useState } from 'react';
import { QrCode, CheckCircle2, AlertCircle, Copy, Send, Check, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatBRL, formatDateBR, formatDocument, isValidCpf, onlyDigits } from '../utils/validators';

export const ContractsPixPage: React.FC = () => {
  const {
    events,
    clients,
    installments,
    mercadoPago,
    generatePixCharge,
    confirmPixPayment,
    pushToast,
  } = useApp();

  const [selectedInsId, setSelectedInsId] = useState<string>(
    installments.find((i) => i.status === 'Aguardando')?.id ?? installments[0]?.id ?? ''
  );
  const [payerCpf, setPayerCpf] = useState('39053344705');
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [loadingPix, setLoadingPix] = useState(false);

  const selectedIns = installments.find((i) => i.id === selectedInsId);
  const selectedEvent = selectedIns ? events.find((e) => e.id === selectedIns.eventId) : undefined;
  const selectedClient = selectedEvent ? clients.find((c) => c.id === selectedEvent.clientId) : undefined;

  const cpfDigits = onlyDigits(payerCpf);
  const cpfValid = isValidCpf(cpfDigits);

  const handleSelectInstallment = (id: string) => {
    setSelectedInsId(id);
    const ins = installments.find((i) => i.id === id);
    const ev = ins ? events.find((e) => e.id === ins.eventId) : undefined;
    const cli = ev ? clients.find((c) => c.id === ev.clientId) : undefined;
    if (cli && onlyDigits(cli.document).length === 11) {
      setPayerCpf(cli.document);
    }
  };

  const handleGenerate = async () => {
    if (!selectedInsId) return;
    if (!cpfValid) {
      pushToast({
        title: 'CPF inválido (módulo 11)',
        description: 'O Mercado Pago exige um CPF válido do pagador para emitir o PIX.',
        tone: 'bad',
      });
      return;
    }
    setLoadingPix(true);
    try {
      await generatePixCharge(selectedInsId, cpfDigits, sendWhatsApp);
    } finally {
      setLoadingPix(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Lista de Parcelas & Contratos */}
      <div className="xl:col-span-7 space-y-4">
        <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold">Parcelas, Sinais & Contratos</h2>
            <p className="text-xs text-[var(--muted)]">
              Ambiente Mercado Pago:{' '}
              <strong className="text-[var(--text)]">
                {mercadoPago.environment === 'sandbox' ? 'Sandbox (Testes)' : 'Produção'}
              </strong>
            </p>
          </div>
          <span className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-[var(--card-2)]">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--good)]" />
            HMAC Webhook Ativo
          </span>
        </div>

        {installments.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-[var(--muted)]">
            Nenhuma parcela cadastrada. Crie um orçamento para gerar sinal e parcelas automaticamente.
          </div>
        ) : (
          <div className="space-y-3">
            {installments.map((ins) => {
              const ev = events.find((e) => e.id === ins.eventId);
              const isSelected = ins.id === selectedInsId;
              return (
                <div
                  key={ins.id}
                  onClick={() => handleSelectInstallment(ins.id)}
                  className={`bento-card p-4 cursor-pointer transition border ${
                    isSelected ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/15' : 'border-[var(--line)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--card-2)]">
                          {ev?.protocol ?? 'EVENTO'}
                        </span>
                        <span className="text-xs font-extrabold">{ev?.title ?? 'Evento'}</span>
                      </div>
                      <div className="text-xs text-[var(--muted)] mt-1">
                        {ins.label} · Vencimento <span className="mono">{formatDateBR(ins.dueDate)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="mono text-sm font-extrabold">{formatBRL(ins.amount)}</div>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5"
                          style={{
                            backgroundColor:
                              ins.status === 'Liquidado'
                                ? 'rgba(24, 140, 103, 0.14)'
                                : 'rgba(212, 137, 24, 0.15)',
                            color: ins.status === 'Liquidado' ? 'var(--good)' : 'var(--warn)',
                          }}
                        >
                          {ins.status}
                        </span>
                      </div>

                      {ins.status === 'Aguardando' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectInstallment(ins.id);
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold text-white shrink-0"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          Cobrar PIX
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Emissor PIX Mercado Pago */}
      <div className="xl:col-span-5">
        <div className="bento-card p-6 space-y-5 sticky top-24">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-base font-extrabold">Emissor PIX Mercado Pago</h2>
          </div>

          {!selectedIns ? (
            <p className="text-xs text-[var(--muted)]">Selecione uma parcela ao lado para emitir a cobrança PIX.</p>
          ) : (
            <>
              <div className="p-4 rounded-2xl bg-[var(--card-2)] border border-[var(--line)] space-y-1">
                <div className="text-xs text-[var(--muted)]">{selectedEvent?.title}</div>
                <div className="text-sm font-extrabold">{selectedIns.label}</div>
                <div className="mono text-2xl font-extrabold text-[var(--accent)]">
                  {formatBRL(selectedIns.amount)}
                </div>
                {selectedClient && (
                  <div className="text-[11px] text-[var(--muted)]">
                    Pagador: <strong className="text-[var(--text)]">{selectedClient.name}</strong> ({selectedClient.phone})
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">CPF do Pagador (validação módulo 11) *</label>
                <div className="relative">
                  <input
                    value={formatDocument(payerCpf)}
                    onChange={(e) => setPayerCpf(onlyDigits(e.target.value).slice(0, 11))}
                    placeholder="000.000.000-00"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-2)] border border-[var(--line)] text-sm mono outline-none pr-10"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    {cpfValid ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--good)]" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-[var(--bad)]" />
                    )}
                  </span>
                </div>
                <span className={`text-[11px] mt-1 block ${cpfValid ? 'text-[var(--good)]' : 'text-[var(--bad)]'}`}>
                  {cpfValid ? 'CPF válido (módulo 11 aprovado)' : 'Informe um CPF válido com 11 dígitos'}
                </span>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendWhatsApp}
                  onChange={(e) => setSendWhatsApp(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                Enviar QR Code + Copia e Cola automaticamente no WhatsApp
              </label>

              {selectedIns.status === 'Aguardando' && (
                <button
                  type="button"
                  disabled={loadingPix}
                  onClick={handleGenerate}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-extrabold text-white shadow-sm hover:opacity-95 transition"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <Send className="w-4 h-4" />
                  {loadingPix ? 'Gerando PIX...' : 'Gerar e enviar cobrança PIX'}
                </button>
              )}

              {selectedIns.pixQrDataUrl && (
                <div className="p-4 rounded-2xl bg-[var(--card-2)] border border-[var(--line)] space-y-3 text-center">
                  <div className="mono text-[11px] font-bold text-[var(--muted)]">
                    TXID: {selectedIns.pixTxId}
                  </div>
                  <img
                    src={selectedIns.pixQrDataUrl}
                    alt="QR Code PIX Mercado Pago"
                    className="w-44 h-44 mx-auto rounded-xl bg-white p-2 border border-[var(--line)]"
                  />
                  <div className="text-left">
                    <div className="text-[11px] font-bold mb-1">PIX Copia e Cola (EMV)</div>
                    <div className="flex gap-2">
                      <input
                        readOnly
                        value={selectedIns.pixCopyPaste ?? ''}
                        className="flex-1 px-2.5 py-2 rounded-lg bg-[var(--card)] border border-[var(--line)] text-[11px] mono outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(selectedIns.pixCopyPaste ?? '');
                          pushToast({ title: 'Código PIX copiado', tone: 'good' });
                        }}
                        className="px-3 py-2 rounded-lg bg-[var(--noir)] text-white text-xs font-bold"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {selectedIns.status === 'Aguardando' && (
                    <button
                      type="button"
                      onClick={() => confirmPixPayment(selectedIns.id)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--good)] text-white text-xs font-extrabold hover:opacity-90 transition"
                    >
                      <Check className="w-4 h-4" />
                      Simular Webhook: Confirmar Pagamento PIX
                    </button>
                  )}
                </div>
              )}

              {selectedIns.status === 'Liquidado' && (
                <div className="p-4 rounded-2xl bg-[var(--good)]/10 border border-[var(--good)]/30 text-xs font-bold text-[var(--good)] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Liquidado em {selectedIns.paidAt} · Data reservada automaticamente!
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
