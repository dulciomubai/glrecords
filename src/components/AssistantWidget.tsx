import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { SectionId } from '../types';
import {
  buildQuotePayloadFromConsultation,
  ConsultationReceipt,
  generateConsultationRef,
  validateConsultationBooking,
} from '../utils/consultation';
import {
  Bot,
  X,
  Send,
  CalendarCheck,
  MessageSquare,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  receipt?: ConsultationReceipt | null;
  navigationTarget?: SectionId | null;
  isError?: boolean;
}

const QUICK_PROMPTS = [
  'Quais serviços a G-EL Records oferece?',
  'Quem faz parte da direcção e onde ficam localizados?',
  'Quero marcar uma consulta para o meu projecto.',
];

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text:
    'Olá! Sou o Assistente Virtual da G-EL Records. Posso esclarecer qualquer dúvida sobre os nossos serviços gráficos, editoriais, audiovisuais, biblioteca digital, editais e equipa, ou marcar uma consulta presencial/online consigo. Em que posso ajudar hoje?',
};

export const AssistantWidget: React.FC = () => {
  const {
    isAssistantOpen,
    assistantInitialTab,
    openAssistant,
    closeAssistant,
    setActiveSection,
    submitQuoteRequest,
    portfolio,
    publications,
    multimedia,
    library,
    opportunities,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'chat' | 'booking'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_ASSISTANT_MESSAGE]);
  const [inputText, setInputText] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);

  // Direct booking form state
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [organization, setOrganization] = useState<string>('');
  const [serviceTopic, setServiceTopic] = useState<string>('Design Gráfico & Publicidade');
  const [preferredDate, setPreferredDate] = useState<string>('2026-12-22');
  const [preferredTime, setPreferredTime] = useState<string>('10:00');
  const [modality, setModality] = useState<string>('Presencial (Xai-Xai EN1)');
  const [notes, setNotes] = useState<string>('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState<boolean>(false);
  const [bookingReceipt, setBookingReceipt] = useState<ConsultationReceipt | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isAssistantOpen) {
      setActiveTab(assistantInitialTab);
    }
  }, [isAssistantOpen, assistantInitialTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending, isAssistantOpen]);

  const sendChatMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputText('');
    setIsSending(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => m.id !== 'welcome' && !m.isError)
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          catalogContext: {
            portfolioTitles: portfolio.map((p) => `${p.title} (${p.year})`),
            publicationTitles: publications.map((p) => `${p.title} (${p.type})`),
            multimediaTitles: multimedia.map((m) => `${m.title} (${m.duration})`),
            libraryTitles: library.map((b) => `${b.title} — ${b.author}`),
            openOpportunities: opportunities
              .filter((o) => o.status === 'aberto')
              .map((o) => `${o.title} (até ${o.deadline})`),
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text:
              data?.error ||
              'Não foi possível obter resposta do Assistente IA neste momento. Pode usar a aba "Marcar Consulta".',
            isError: true,
          },
        ]);
        return;
      }

      let savedReceipt: ConsultationReceipt | null = data?.consultationReceipt || null;
      if (savedReceipt) {
        try {
          const quotePayload = buildQuotePayloadFromConsultation(
            savedReceipt,
            savedReceipt.referenceCode
          );
          await submitQuoteRequest(quotePayload);
        } catch {
          // Keep receipt shown even if cloud write fails transiently
        }
      }

      const navTarget = data?.navigationTarget as SectionId | null;

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text:
            data?.reply ||
            'Estou aqui para ajudar com informações sobre a G-EL Records ou marcação de consultas.',
          receipt: savedReceipt,
          navigationTarget: navTarget,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            'Erro de ligação ao servidor do assistente. Verifique a ligação ou marque directamente na aba "Marcar Consulta".',
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const bookingInput = {
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      organization: organization.trim() || undefined,
      serviceTopic,
      preferredDate,
      preferredTime,
      modality,
      notes: notes.trim() || undefined,
    };

    const validationError = validateConsultationBooking(bookingInput);
    if (validationError) {
      setBookingError(validationError);
      return;
    }

    setBookingError(null);
    setIsBooking(true);

    try {
      const referenceCode = generateConsultationRef();
      const payload = buildQuotePayloadFromConsultation(bookingInput, referenceCode);
      await submitQuoteRequest(payload);

      const now = new Date();
      const bookedAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      setBookingReceipt({
        ...bookingInput,
        referenceCode,
        bookedAt,
      });

      setClientName('');
      setClientPhone('');
      setClientEmail('');
      setOrganization('');
      setNotes('');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Não foi possível gravar a consulta. Tente novamente.';
      setBookingError(
        msg.startsWith('{')
          ? 'Não foi possível confirmar a marcação na nuvem neste momento.'
          : msg
      );
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <>
      {/* Floating Assistant Trigger */}
      {!isAssistantOpen && (
        <button
          type="button"
          onClick={() => openAssistant('chat')}
          aria-label="Abrir Assistente Virtual da G-EL Records"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-red-700 hover:bg-red-800 text-white shadow-xl border border-red-500/60 transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <span className="w-7 h-7 rounded-full bg-white text-red-700 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold tracking-wide whitespace-nowrap">
            Assistente G-EL
          </span>
        </button>
      )}

      {/* Assistant Drawer Modal */}
      {isAssistantOpen && (
        <div
          role="dialog"
          aria-label="Assistente Virtual da G-EL Records"
          className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-1.5rem)] max-w-[430px] h-[min(640px,84vh)] bg-white rounded-2xl border border-red-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-150"
        >
          {/* Header */}
          <div className="bg-red-800 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-white text-red-700 flex items-center justify-center shrink-0 shadow">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">
                  Assistente Virtual G-EL Records
                </h3>
                <p className="text-[11px] text-red-100 truncate">
                  Informação institucional &amp; marcação de consultas
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeAssistant}
              aria-label="Fechar Assistente Virtual"
              className="p-1.5 rounded-full text-red-100 hover:text-white hover:bg-red-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 bg-red-50 border-b border-red-200 p-1 gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'chat'
                  ? 'bg-white text-red-800 shadow-2xs border border-red-200'
                  : 'text-red-700 hover:bg-red-100/70'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Conversar (IA)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('booking')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'booking'
                  ? 'bg-white text-red-800 shadow-2xs border border-red-200'
                  : 'text-red-700 hover:bg-red-100/70'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Marcar Consulta</span>
            </button>
          </div>

          {/* TAB 1: CONVERSATIONAL AI */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col min-h-0 bg-white">
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-red-700 text-white rounded-br-xs'
                          : msg.isError
                          ? 'bg-red-50 text-red-800 border border-red-300 rounded-bl-xs'
                          : 'bg-red-50/70 text-red-950 border border-red-100 rounded-bl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.isError && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('booking')}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-white bg-red-700 hover:bg-red-800 px-2.5 py-1 rounded"
                      >
                        <CalendarCheck className="w-3 h-3" />
                        <span>Ir para Marcar Consulta</span>
                      </button>
                    )}

                    {msg.navigationTarget && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSection(msg.navigationTarget!);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-red-700 hover:text-red-900 bg-red-50 border border-red-200 px-2.5 py-1 rounded"
                      >
                        <span>Abrir secção agora</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}

                    {msg.receipt && (
                      <div className="mt-2 w-full max-w-[92%] p-3 bg-white border-2 border-red-600 rounded-lg space-y-1.5 text-[11px] text-red-950 shadow-xs">
                        <div className="flex items-center justify-between font-bold text-red-700">
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Consulta Confirmada
                          </span>
                          <span className="font-mono">{msg.receipt.referenceCode}</span>
                        </div>
                        <div>
                          <strong>Cliente:</strong> {msg.receipt.clientName}
                        </div>
                        <div>
                          <strong>Assunto:</strong> {msg.receipt.serviceTopic}
                        </div>
                        <div>
                          <strong>Quando:</strong> {msg.receipt.preferredDate} às{' '}
                          {msg.receipt.preferredTime}
                        </div>
                        <div>
                          <strong>Modalidade:</strong> {msg.receipt.modality}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {isSending && (
                  <div className="flex items-start">
                    <div className="bg-red-50 border border-red-100 text-red-700 rounded-xl px-3.5 py-2 text-xs font-mono">
                      A consultar assistente...
                    </div>
                  </div>
                )}

                {messages.length === 1 && (
                  <div className="pt-2 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-red-600 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Sugestões rápidas</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_PROMPTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendChatMessage(q)}
                          className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-900 border border-red-200 transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendChatMessage(inputText);
                }}
                className="p-3 border-t border-red-200 bg-red-50/40 flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Escreva a sua dúvida ou peça para marcar consulta..."
                  aria-label="Mensagem para o Assistente Virtual"
                  className="flex-1 bg-white border border-red-200 rounded-lg px-3 py-2 text-xs text-red-950 focus:border-red-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSending || !inputText.trim()}
                  aria-label="Enviar mensagem"
                  className="p-2.5 rounded-lg bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: DIRECT CONSULTATION BOOKING */}
          {activeTab === 'booking' && (
            <div className="flex-1 overflow-y-auto p-4 bg-white">
              {bookingReceipt ? (
                <div className="p-5 bg-red-50 border border-red-200 rounded-xl space-y-4 text-xs">
                  <div className="flex items-center gap-2 text-red-700 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Consulta Marcada com Sucesso!</span>
                  </div>
                  <p className="text-red-900 leading-relaxed">
                    A sua solicitação de atendimento foi registada na agenda da G-EL Records e será confirmada pela nossa equipa pelo telefone ou e-mail indicado.
                  </p>
                  <div className="bg-white p-3.5 rounded-lg border border-red-200 space-y-1.5 text-red-950">
                    <div className="font-mono font-bold text-red-700">
                      Referência: {bookingReceipt.referenceCode}
                    </div>
                    <div>
                      <strong>Nome:</strong> {bookingReceipt.clientName}
                    </div>
                    <div>
                      <strong>Serviço:</strong> {bookingReceipt.serviceTopic}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-red-600" />
                      <span>
                        {bookingReceipt.preferredDate} às {bookingReceipt.preferredTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-600" />
                      <span>{bookingReceipt.modality}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setBookingReceipt(null)}
                    className="w-full py-2.5 bg-red-700 hover:bg-red-800 text-white font-bold rounded-lg transition-colors"
                  >
                    Marcar Outra Consulta
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-3 text-xs">
                  <p className="text-[11px] text-red-800 leading-relaxed">
                    Agende atendimento presencial em <strong>Xai-Xai (EN1)</strong>, videochamada ou chamada WhatsApp com a equipa G-EL Records.
                  </p>

                  <div className="space-y-1">
                    <label className="font-semibold text-red-950">Nome Completo *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Maria Celeste Sitoe"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-red-950">Telefone / WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        placeholder="+258 84 000 0000"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-red-950">E-mail *</label>
                      <input
                        type="email"
                        required
                        placeholder="nome@dominio.com"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-red-950">Empresa / Instituição (Opcional)</label>
                    <input
                      type="text"
                      placeholder="Ex: Editora / Organização"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-red-950">Assunto / Serviço *</label>
                    <select
                      value={serviceTopic}
                      onChange={(e) => setServiceTopic(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    >
                      <option value="Design Gráfico & Publicidade">Design Gráfico &amp; Publicidade</option>
                      <option value="Maquetização & Paginação de Livros">Maquetização &amp; Paginação de Livros</option>
                      <option value="Produção Editorial & ISBN">Produção Editorial &amp; ISBN</option>
                      <option value="Spots Publicitários & Audiovisual">Spots Publicitários &amp; Audiovisual</option>
                      <option value="Fotografia Profissional">Fotografia Profissional</option>
                      <option value="Produção Cultural & Eventos">Produção Cultural &amp; Eventos</option>
                      <option value="Consulta Geral / Parceria">Consulta Geral / Parceria</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-red-950">Data Preferida *</label>
                      <input
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-red-950">Horário *</label>
                      <input
                        type="time"
                        required
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-red-950">Modalidade *</label>
                    <select
                      value={modality}
                      onChange={(e) => setModality(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    >
                      <option value="Presencial (Xai-Xai EN1)">Presencial (Sede Xai-Xai, EN1)</option>
                      <option value="Videochamada Online">Videochamada Online</option>
                      <option value="Chamada Telefónica / WhatsApp">Chamada Telefónica / WhatsApp</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-red-950">Observações (Opcional)</label>
                    <textarea
                      rows={2}
                      placeholder="Resuma brevemente o que deseja tratar na consulta..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    />
                  </div>

                  {bookingError && (
                    <div
                      role="alert"
                      className="p-2.5 bg-red-50 border border-red-300 text-red-800 rounded flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                      <span>{bookingError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isBooking}
                    className="w-full py-3 px-4 bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    <span>{isBooking ? 'A Confirmar Marcação...' : 'Confirmar Marcação de Consulta'}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};
