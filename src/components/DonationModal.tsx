import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { DonationCurrency, DonationMethod } from '../types';
import {
  PRESET_AMOUNTS_BY_CURRENCY,
  DONATION_METHOD_LABELS,
  formatDonationAmount,
  validateDonationForm,
  buildDonationWhatsAppUrl,
} from '../utils/donation';
import {
  Heart,
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  MessageCircle,
  Smartphone,
  Landmark,
  MapPin,
} from 'lucide-react';

const DONATION_PURPOSES = [
  'Produção Cultural & Jovens Talentos',
  'Edição de Livros & Biblioteca Digital',
  'Equipamento Audiovisual da Equipa',
  'Fundo Geral da Equipa G-EL Records',
];

export const DonationModal: React.FC = () => {
  const { isDonationModalOpen, closeDonationModal, submitDonation } = useApp();

  const [currency, setCurrency] = useState<DonationCurrency>('MT');
  const [rawAmount, setRawAmount] = useState<string>('1000');
  const [method, setMethod] = useState<DonationMethod>('mkesh');
  const [purpose, setPurpose] = useState<string>(DONATION_PURPOSES[0]);
  const [donorName, setDonorName] = useState<string>('');
  const [donorContact, setDonorContact] = useState<string>('');
  const [donorEmail, setDonorEmail] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [copiedPhone, setCopiedPhone] = useState<boolean>(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    reference: string;
    donorName: string;
    amount: number;
    currency: DonationCurrency;
    method: DonationMethod;
    purpose: string;
  } | null>(null);

  useEffect(() => {
    if (!isDonationModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDonationModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDonationModalOpen, closeDonationModal]);

  const presets = PRESET_AMOUNTS_BY_CURRENCY[currency];

  const handleCurrencyChange = (nextCurrency: DonationCurrency) => {
    setCurrency(nextCurrency);
    const defaultPreset = PRESET_AMOUNTS_BY_CURRENCY[nextCurrency][1];
    setRawAmount(String(defaultPreset));
    setError(null);
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText('833594220');
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2500);
    } catch {
      setCopiedPhone(false);
    }
  };

  const resetModalForm = () => {
    setCurrency('MT');
    setRawAmount('1000');
    setMethod('mkesh');
    setPurpose(DONATION_PURPOSES[0]);
    setDonorName('');
    setDonorContact('');
    setDonorEmail('');
    setMessage('');
    setError(null);
    setSubmittedReceipt(null);
  };

  const handleClose = () => {
    if (submittedReceipt) {
      resetModalForm();
    }
    closeDonationModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateDonationForm({
      donorName,
      donorContact,
      donorEmail,
      rawAmount,
      currency,
      method,
    });

    if (!validation.valid || validation.amount === undefined) {
      setError(validation.error || 'Verifique os dados da sua contribuição.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const reference = await submitDonation({
        donorName: donorName.trim(),
        donorContact: donorContact.trim(),
        donorEmail: donorEmail.trim() || undefined,
        amount: validation.amount,
        currency,
        method,
        purpose,
        message: message.trim() || undefined,
      });

      setSubmittedReceipt({
        reference,
        donorName: donorName.trim(),
        amount: validation.amount,
        currency,
        method,
        purpose,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível registar a doação.';
      setError(msg.startsWith('{') ? 'Erro ao registar a contribuição na nuvem. Tente novamente.' : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isDonationModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="donation-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-red-950 rounded-xl border border-red-200 max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col"
          >
        {/* Header */}
        <div className="bg-red-700 text-white px-6 py-4 flex items-center justify-between border-b border-red-800 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-white text-red-700 flex items-center justify-center shrink-0">
              <Heart className="w-4 h-4 fill-red-600 text-red-600" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-red-100">
                Mecenato & Apoio Comunitário · G-EL Records
              </div>
              <h3 id="donation-modal-title" className="text-base font-bold text-white">
                Apoie a Nossa Equipa
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-red-100 hover:text-white rounded hover:bg-red-800 transition-colors"
            aria-label="Fechar janela de doação"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {submittedReceipt ? (
            <div className="text-center py-4 space-y-5">
              <div className="w-14 h-14 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h4 className="text-2xl font-bold text-red-950">
                  Obrigado pelo seu apoio, {submittedReceipt.donorName}!
                </h4>
                <p className="text-xs text-red-900/80 max-w-md mx-auto leading-relaxed">
                  A sua intenção de contribuição para a equipa da G-EL Records foi registada com a referência abaixo.
                </p>
              </div>

              <div className="bg-red-50/70 border border-red-200 rounded-lg p-5 text-left space-y-3 max-w-md mx-auto text-xs">
                <div className="flex items-center justify-between border-b border-red-200 pb-2">
                  <span className="text-red-800 font-medium">Referência</span>
                  <span className="font-mono font-bold text-red-950">{submittedReceipt.reference}</span>
                </div>
                <div className="flex items-center justify-between border-b border-red-200 pb-2">
                  <span className="text-red-800 font-medium">Valor</span>
                  <span className="font-mono font-bold text-red-700 tabular-nums">
                    {formatDonationAmount(submittedReceipt.amount, submittedReceipt.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-red-200 pb-2">
                  <span className="text-red-800 font-medium">Meio</span>
                  <span className="font-semibold text-red-950 text-right">
                    {DONATION_METHOD_LABELS[submittedReceipt.method]}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-red-800 font-medium">Destino</span>
                  <span className="font-semibold text-red-950 text-right">{submittedReceipt.purpose}</span>
                </div>
              </div>

              {(submittedReceipt.method === 'mkesh' || submittedReceipt.method === 'emola') && (
                <div className="bg-white border border-red-200 rounded-lg p-4 max-w-md mx-auto text-xs space-y-2">
                  <div className="font-semibold text-red-950">
                    Para concluir via {submittedReceipt.method === 'mkesh' ? 'M-Kesh' : 'e-Mola'}, transfira para:
                  </div>
                  <div className="flex items-center justify-between bg-red-50 px-3 py-2 rounded border border-red-100">
                    <span className="font-mono font-bold text-sm text-red-950 tabular-nums">
                      (+258) 83 35 94 220
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-red-200 rounded text-[11px] font-semibold text-red-700 hover:bg-red-100 transition-colors"
                    >
                      {copiedPhone ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedPhone ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={buildDonationWhatsAppUrl(submittedReceipt)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Confirmar via WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={resetModalForm}
                  className="w-full sm:w-auto px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-800 font-semibold text-xs rounded border border-red-200 transition-colors whitespace-nowrap"
                >
                  Fazer Outra Doação
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto px-4 py-2.5 text-red-700 hover:text-red-950 font-medium text-xs whitespace-nowrap"
                >
                  Fechar
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 text-xs" noValidate>
              <p className="text-red-900/85 leading-relaxed">
                Cada contribuição fortalece directamente a equipa da G-EL Records na criação de livros acessíveis, produção cinematográfica independente, bolsas culturais e oficinas para jovens criadores em Moçambique.
              </p>

              {/* Currency & Amount Selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-red-950">1. Escolha a moeda e o valor do apoio</span>
                  <div className="inline-flex items-center gap-1 p-1 bg-red-50 border border-red-200 rounded-md" role="group" aria-label="Selecionar moeda">
                    {(['MT', 'EUR', 'USD'] as DonationCurrency[]).map((curr) => (
                      <button
                        key={curr}
                        type="button"
                        onClick={() => handleCurrencyChange(curr)}
                        className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded transition-colors ${
                          currency === curr
                            ? 'bg-red-600 text-white'
                            : 'text-red-800 hover:bg-red-100'
                        }`}
                      >
                        {curr}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {presets.map((preset) => {
                    const isSelected = rawAmount === String(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setRawAmount(String(preset));
                          setError(null);
                        }}
                        className={`py-2.5 px-3 rounded border font-mono font-bold text-xs tabular-nums transition-colors ${
                          isSelected
                            ? 'bg-red-600 text-white border-red-600 shadow-sm'
                            : 'bg-red-50/50 text-red-950 border-red-200 hover:border-red-400'
                        }`}
                      >
                        {formatDonationAmount(preset, currency)}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <label htmlFor="donation-amount" className="font-semibold text-red-950 block">
                    Outro valor ({currency}) *
                  </label>
                  <input
                    id="donation-amount"
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder={`Ex: ${presets[1]}`}
                    value={rawAmount}
                    onChange={(e) => {
                      setRawAmount(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2.5 text-sm font-mono tabular-nums text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Purpose & Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="donation-purpose" className="font-semibold text-red-950 block">
                    Área de Apoio
                  </label>
                  <select
                    id="donation-purpose"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2.5 text-xs text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                  >
                    {DONATION_PURPOSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="donation-method" className="font-semibold text-red-950 block">
                    Meio de Contribuição
                  </label>
                  <select
                    id="donation-method"
                    value={method}
                    onChange={(e) => setMethod(e.target.value as DonationMethod)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2.5 text-xs text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                  >
                    <option value="mkesh">M-Kesh</option>
                    <option value="emola">e-Mola</option>
                    <option value="transferencia">Transferência Bancária</option>
                    <option value="apoio_directo">Apoio Directo na Sede (Xai-Xai)</option>
                  </select>
                </div>
              </div>

              {/* Method Details Box */}
              <div className="bg-red-50/70 border border-red-200 rounded-lg p-3.5 text-xs text-red-900 space-y-1.5">
                {(method === 'mkesh' || method === 'emola') && (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-red-600 shrink-0" />
                      <span>
                        Conta {method === 'mkesh' ? 'M-Kesh' : 'e-Mola'}:{' '}
                        <strong className="font-mono text-red-950 tabular-nums">(+258) 83 35 94 220</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-red-200 rounded text-[11px] font-semibold text-red-700 hover:bg-red-100 transition-colors shrink-0"
                    >
                      {copiedPhone ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedPhone ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </div>
                )}

                {method === 'transferencia' && (
                  <div className="flex items-start gap-2">
                    <Landmark className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>
                      Após registar o apoio, enviaremos as coordenadas bancárias oficiais por e-mail (<strong className="font-mono">infogelrecords@gmail.com</strong>) ou WhatsApp (<strong className="font-mono">(+258) 83 35 94 220</strong>).
                    </span>
                  </div>
                )}

                {method === 'apoio_directo' && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>
                      Recepção presencial nos estúdios da G-EL Records: <strong>Cidade de Xai-Xai, EN1</strong>, Província de Gaza (Seg–Sex, 08:30–18:00).
                    </span>
                  </div>
                )}
              </div>

              {/* Donor Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="donation-name" className="font-semibold text-red-950 block">
                    Nome Completo ou Entidade *
                  </label>
                  <input
                    id="donation-name"
                    type="text"
                    required
                    placeholder="Ex: Ana Maria Sitoe"
                    value={donorName}
                    onChange={(e) => {
                      setDonorName(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="donation-contact" className="font-semibold text-red-950 block">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    id="donation-contact"
                    type="tel"
                    required
                    placeholder="+258 84 000 0000"
                    value={donorContact}
                    onChange={(e) => {
                      setDonorContact(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="donation-email" className="font-semibold text-red-950 block">
                    E-mail (Opcional)
                  </label>
                  <input
                    id="donation-email"
                    type="email"
                    placeholder="apoiante@dominio.com"
                    value={donorEmail}
                    onChange={(e) => {
                      setDonorEmail(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="donation-message" className="font-semibold text-red-950 block">
                    Nota de Incentivo (Opcional)
                  </label>
                  <input
                    id="donation-message"
                    type="text"
                    placeholder="Mensagem para a equipa..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 bg-red-50 border border-red-300 text-red-800 rounded flex items-center gap-2 font-medium"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-red-100">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 text-red-700 hover:text-red-950 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold rounded transition-colors shadow-sm whitespace-nowrap"
                >
                  <Heart className="w-4 h-4" />
                  <span>{isSubmitting ? 'A Registar Apoio...' : 'Confirmar Apoio à Equipa'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
