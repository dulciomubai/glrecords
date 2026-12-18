import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  MessageCircle,
  Instagram,
  Youtube,
  Linkedin,
  Facebook
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { submitQuoteRequest } = useApp();

  const [clientName, setClientName] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [organization, setOrganization] = useState<string>('');
  const [serviceType, setServiceType] = useState<string>('Maquetização e Paginação de Livros');
  const [budgetRange, setBudgetRange] = useState<string>('Investimento Médio');
  const [timeline, setTimeline] = useState<string>('30 a 60 dias');
  const [description, setDescription] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !clientPhone.trim() || !description.trim()) {
      setFormError('Por favor preencha todos os campos obrigatórios (*).');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      await submitQuoteRequest({
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        clientPhone: clientPhone.trim(),
        organization: organization.trim() || undefined,
        serviceType,
        budgetRange,
        timeline,
        description: description.trim()
      });

      setIsSubmitted(true);
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setOrganization('');
      setDescription('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao submeter pedido de orçamento.';
      setFormError(msg.startsWith('{') ? 'Não foi possível enviar o pedido para a nuvem. Tente novamente.' : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppDirect = () => {
    const text = encodeURIComponent('Olá equipa da G-EL Records! Gostaria de agendar uma reunião exploratória e obter um orçamento para os vossos serviços de comunicação, editorial e audiovisual.');
    window.open(`https://wa.me/258833594220?text=${text}`, '_blank');
  };

  return (
    <section className="py-20 bg-red-50 text-red-950 border-b border-red-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section Header */}
        <div className="max-w-3xl space-y-3">
          <div className="text-xs uppercase tracking-widest text-red-600 font-mono font-semibold">
            Capítulo 08 · Contactos & Atendimento
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-red-950">
            Vamos dar forma ao seu próximo grande projecto.
          </h2>
          <p className="text-base text-red-900/80">
            Fale directamente connosco para solicitação de orçamentos, parcerias institucionais ou visitas técnicas aos estúdios da G-EL Records.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12">
          
          {/* Institutional Contact Info & Socials */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-5 space-y-8"
          >
            
            <div className="space-y-6 text-sm">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-red-950 text-base">Sede & Estúdios Criativos</h4>
                  <p className="text-red-900/80 mt-1 leading-relaxed text-xs">
                    Cidade de Xai-Xai, EN1<br />
                    Província de Gaza, Moçambique
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-red-950 text-base">Contactos Telefónicos</h4>
                  <p className="text-red-900/80 mt-1 text-xs font-mono">
                    Geral / WhatsApp: (+258) 83 35 94 220
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-red-950 text-base">Correio Electrónico</h4>
                  <p className="text-red-900/80 mt-1 text-xs font-mono">
                    infogelrecords@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-red-950 text-base">Horário de Atendimento</h4>
                  <p className="text-red-900/80 mt-1 text-xs">
                    Segunda a Sexta-feira: 08:30 – 18:00<br />
                    Sábados (Apenas com marcação prévia): 09:00 – 13:00
                  </p>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Callout */}
            <div className="p-6 bg-white rounded-xl border border-red-200 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-red-950 text-sm">Canal Directo WhatsApp</h4>
                  <div className="text-[11px] text-red-800/80">Atendimento rápido com a direcção comercial</div>
                </div>
              </div>

              <button
                onClick={handleWhatsAppDirect}
                className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Conversar no WhatsApp ((+258) 83 35 94 220)</span>
              </button>
            </div>

            {/* Social Media Presence */}
            <div className="space-y-3 pt-2">
              <div className="text-xs uppercase font-mono tracking-wider text-red-600 font-semibold">
                Redes Sociais & Canais Oficiais:
              </div>
              <div className="flex items-center gap-3">
                <a 
                  href="https://www.instagram.com/gel_records?hvrq=MTIyOXFraTRjNGRuaw==" 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-10 h-10 rounded bg-white border border-red-200 flex items-center justify-center text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                  aria-label="Instagram da G-EL Records"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a 
                  href="https://www.facebook.com/profile.php?id=100064306383163" 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-10 h-10 rounded bg-white border border-red-200 flex items-center justify-center text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                  aria-label="Facebook da G-EL Records"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a 
                  href="https://youtube.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-10 h-10 rounded bg-white border border-red-200 flex items-center justify-center text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                  aria-label="YouTube da G-EL Records"
                >
                  <Youtube className="w-4 h-4" />
                </a>
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-10 h-10 rounded bg-white border border-red-200 flex items-center justify-center text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                  aria-label="LinkedIn da G-EL Records"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>

          </motion.div>

          {/* Quote & Service Request Form (Crisp White Card with Red Border) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-7 bg-white text-red-950 p-8 sm:p-10 rounded-xl border border-red-200 shadow-lg"
          >
            <div className="space-y-2 mb-6">
              <h3 className="text-xl font-bold text-red-950">
                Solicitação de Proposta & Orçamento
              </h3>
              <p className="text-xs text-red-800/80">
                Preencha os detalhes do seu projecto. A nossa equipa analisará o briefing e enviará proposta comercial no prazo de 24 a 48 horas úteis.
              </p>
            </div>

            {isSubmitted ? (
              <div className="p-8 bg-red-50 border border-red-200 rounded-lg text-center space-y-4 animate-in fade-in">
                <CheckCircle2 className="w-12 h-12 text-red-600 mx-auto" />
                <h4 className="text-xl font-bold text-red-950">Solicitação Recebida com Sucesso!</h4>
                <p className="text-xs text-red-800 max-w-md mx-auto leading-relaxed">
                  O seu pedido de orçamento foi arquivado no nosso sistema com alta prioridade. Entraremos em contacto através do e-mail ou telefone fornecido.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
                >
                  Enviar Outra Mensagem
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-red-950">O seu Nome ou da Empresa *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: João Machel / Ministério das Finanças"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-red-950">Organização / Entidade (Opcional)</label>
                    <input
                      type="text"
                      placeholder="Ex: Editora Letras Vivas"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-red-950">Correio Electrónico (E-mail) *</label>
                    <input
                      type="email"
                      required
                      placeholder="contacto@instituicao.org"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-red-950">Serviço Principal *</label>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    >
                      <option value="Maquetização e Paginação de Livros">Maquetização & Paginação de Livros</option>
                      <option value="Serviços Gráficos e Publicitários">Serviços Gráficos & Publicitários</option>
                      <option value="Produção Editorial Completa">Produção Editorial Completa</option>
                      <option value="Criação de Revistas e Jornais">Criação de Revistas & Jornais</option>
                      <option value="Produção Cinematográfica">Produção Cinematográfica</option>
                      <option value="Spots Publicitários TV/Rádio">Spots Publicitários TV/Rádio</option>
                      <option value="Fotografia Profissional">Fotografia Profissional</option>
                      <option value="Produção Cultural e Eventos">Produção Cultural e Eventos</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-red-950">Escala de Orçamento</label>
                    <select
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    >
                      <option value="Projecto Independente / Inicial">Projecto Independente / Inicial</option>
                      <option value="Investimento Médio">Investimento Médio</option>
                      <option value="Corporativo / Alta Envergadura">Corporativo / Alta Envergadura</option>
                      <option value="A definir na proposta">A definir na proposta</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-red-950">Prazo Esperado</label>
                    <select
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                    >
                      <option value="Urgente (menos de 15 dias)">Urgente (&lt; 15 dias)</option>
                      <option value="30 a 60 dias">30 a 60 dias</option>
                      <option value="Flexível / Sem pressa">Flexível</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-red-950">Descrição do Projecto & Especificações *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Descreva o escopo, número de páginas do livro, duração do vídeo, público-alvo ou necessidades gráficas..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 focus:bg-white focus:border-red-600 focus:outline-none"
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-3 bg-red-50 border border-red-300 text-red-800 rounded font-medium"
                  >
                    {formError}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'A Enviar Pedido...' : 'Submeter Pedido de Orçamento Formal'}</span>
                  </button>
                </div>

              </form>
            )}

          </motion.div>

        </div>

      </div>
    </section>
  );
};
