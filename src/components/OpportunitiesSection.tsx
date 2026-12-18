import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp, buildShareUrl } from '../context/AppContext';
import { Opportunity } from '../types';
import { ShareButtons } from './ShareButtons';
import {
  ArrowRight,
  CheckCircle2,
  X,
  UploadCloud,
  FileCheck2,
  Clock,
} from 'lucide-react';

export const OpportunitiesSection: React.FC = () => {
  const { opportunities, activeSection, selectedItemId, navigateTo, submitRegistration } = useApp();
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);

  const [candidateName, setCandidateName] = useState<string>('');
  const [candidateEmail, setCandidateEmail] = useState<string>('');
  const [candidatePhone, setCandidatePhone] = useState<string>('');
  const [dynamicAnswers, setDynamicAnswers] = useState<Record<string, string>>({});
  const [attachedFileName, setAttachedFileName] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [receiptCode, setReceiptCode] = useState<string | null>(null);

  const resetFormFields = () => {
    setCandidateName('');
    setCandidateEmail('');
    setCandidatePhone('');
    setDynamicAnswers({});
    setAttachedFileName('');
    setFormError(null);
    setReceiptCode(null);
  };

  useEffect(() => {
    if (selectedItemId) {
      const found = opportunities.find((o) => o.id === selectedItemId) || null;
      if (found) {
        setSelectedOpportunity(found);
        resetFormFields();
      } else {
        setSelectedOpportunity(null);
      }
    } else {
      setSelectedOpportunity(null);
    }
  }, [selectedItemId, opportunities]);

  useEffect(() => {
    if (!selectedOpportunity) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedOpportunity(null);
        navigateTo(activeSection, null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOpportunity, activeSection, navigateTo]);

  const openForm = (op: Opportunity) => {
    setSelectedOpportunity(op);
    resetFormFields();
    navigateTo(activeSection, op.id);
  };

  const closeForm = () => {
    setSelectedOpportunity(null);
    navigateTo(activeSection, null);
  };

  const handleDynamicChange = (field: string, val: string) => {
    setDynamicAnswers((prev) => ({ ...prev, [field]: val }));
  };

  const handleFakeFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpportunity) return;

    if (!candidateName.trim() || !candidateEmail.trim() || !candidatePhone.trim()) {
      setFormError('Por favor preencha todos os campos obrigatórios de identificação.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const code = await submitRegistration({
        opportunityId: selectedOpportunity.id,
        opportunityTitle: selectedOpportunity.title,
        candidateName: candidateName.trim(),
        candidateEmail: candidateEmail.trim(),
        candidatePhone: candidatePhone.trim(),
        formData: {
          ...dynamicAnswers,
          ...(attachedFileName ? { anexoFicheiro: attachedFileName } : {}),
        },
      });

      setReceiptCode(code);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível enviar a inscrição. Tente novamente.';
      setFormError(msg.startsWith('{') ? 'Erro ao registar inscrição na nuvem. Verifique os campos e tente novamente.' : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeLabel = (type: Opportunity['type']): string => {
    switch (type) {
      case 'concurso':
        return 'Concurso & Prémio Literário';
      case 'formacao':
        return 'Formação Profissional';
      case 'casting':
        return 'Casting & Audição';
      case 'festival':
        return 'Convocatória para Festival';
      case 'edital':
        return 'Edital de Apoio Cultural';
      default:
        return 'Oportunidade';
    }
  };

  return (
    <section className="py-16 lg:py-20 bg-red-50 border-b border-red-200 text-red-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl space-y-3"
        >
          <div className="text-xs uppercase tracking-widest text-red-600 font-mono font-semibold">
            Capítulo 07 · Editais, Castings &amp; Formações
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-red-950">
            Inscrições abertas e convocatórias culturais.
          </h2>
          <p className="text-base text-red-900/80">
            Participe nos concursos literários da agência, faça audição para produções audiovisuais ou candidate-se a workshops de paginação e edição através do nosso sistema digital.
          </p>
        </motion.div>

        {/* Opportunities List Grid */}
        <div
          className={`grid gap-8 ${
            opportunities.length === 2
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {opportunities.map((op, index) => (
            <motion.div
              key={op.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.34,
                delay: Math.min(index * 0.05, 0.2),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="bg-white rounded-xl border border-red-200 p-8 flex flex-col justify-between hover:border-red-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 space-y-6"
            >
              <div className="space-y-4">
                {/* Meta Header */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-red-600 font-bold uppercase">{getTypeLabel(op.type)}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                      op.status === 'aberto' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {op.status === 'aberto' ? 'Inscrições Abertas' : 'Encerrado'}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-red-950 leading-snug">
                  {op.title}
                </h3>

                <p className="text-xs text-red-900/80 leading-relaxed">
                  {op.description}
                </p>

                {/* Deadline & Key requirements */}
                <div className="pt-2 border-t border-red-100 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-red-900 font-medium">
                    <Clock className="w-4 h-4 text-red-600 shrink-0" />
                    <span>
                      Data Limite: <strong className="text-red-950">{op.deadline}</strong>
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-mono text-red-500 uppercase font-semibold">
                      Requisitos Principais:
                    </div>
                    {op.requirements.slice(0, 3).map((req, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-red-900/80 text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Benefits */}
                <div className="p-3 bg-red-50 rounded border border-red-200 text-xs text-red-950 leading-relaxed">
                  <span className="font-bold text-red-700">Benefícios &amp; Prémio:</span> {op.benefits}
                </div>
              </div>

              {/* Action Button & Share */}
              <div className="pt-4 border-t border-red-100 space-y-3">
                <button
                  type="button"
                  disabled={op.status !== 'aberto'}
                  onClick={() => openForm(op)}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2"
                >
                  <span>Preencher Formulário de Inscrição</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="pt-2 border-t border-red-50 flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-red-500">Divulgar Edital:</span>
                  <ShareButtons
                    compact
                    url={buildShareUrl('inscricoes', op.id)}
                    title={op.title}
                    description={op.description}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Interactive Registration Submission Modal */}
      <AnimatePresence>
        {selectedOpportunity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeForm}
            className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl border border-red-200 max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-red-700 text-white px-6 py-4 flex items-center justify-between border-b border-red-800">
                <div className="space-y-0.5">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-red-100">
                    Formulário Oficial de Inscrição · G-EL Records
                  </div>
                  <h4 className="text-sm font-bold truncate max-w-md">
                    {selectedOpportunity.title}
                  </h4>
                </div>

                <button
                  type="button"
                  onClick={closeForm}
                  className="p-1.5 text-red-100 hover:text-white rounded"
                  aria-label="Fechar formulário"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 sm:p-8">
                {receiptCode ? (
                /* Success View */
                <div className="text-center py-8 space-y-4 animate-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto">
                    <FileCheck2 className="w-8 h-8" />
                  </div>

                  <h4 className="text-2xl font-bold text-red-950">
                    Inscrição Submetida com Sucesso!
                  </h4>

                  <p className="text-sm text-red-900/80 max-w-md mx-auto">
                    A sua candidatura para <strong>{selectedOpportunity.title}</strong> foi registada com sucesso na plataforma da G-EL Records.
                  </p>

                  <div className="p-4 bg-red-50 rounded-lg max-w-sm mx-auto border border-red-200 space-y-1">
                    <div className="text-xs uppercase font-mono text-red-700">
                      Código de Comprovativo de Inscrição:
                    </div>
                    <div className="text-xl font-mono font-bold text-red-600 tracking-wider">
                      {receiptCode}
                    </div>
                    <div className="text-[11px] text-red-800">
                      Guarde este número para acompanhamento do processo.
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      onClick={closeForm}
                      className="px-6 py-2.5 bg-red-600 text-white font-semibold text-xs rounded hover:bg-red-700 transition-colors"
                    >
                      Concluir e Voltar
                    </button>
                  </div>
                </div>
              ) : (
                /* Inscription Form */
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  <div className="p-4 bg-red-50 rounded border border-red-200 text-xs text-red-900 space-y-2">
                    <div className="font-bold text-red-700">Prazo de Encerramento: {selectedOpportunity.deadline}</div>
                    <div>Certifique-se de preencher todos os dados verídicos. O resultado será comunicado por e-mail e telefone.</div>
                    <div className="pt-2 border-t border-red-200/70">
                      <ShareButtons
                        url={buildShareUrl('inscricoes', selectedOpportunity.id)}
                        title={selectedOpportunity.title}
                        description={selectedOpportunity.description}
                      />
                    </div>
                  </div>

                  {formError && (
                    <div className="p-3 bg-red-100 border border-red-300 text-red-900 text-xs rounded font-medium">
                      {formError}
                    </div>
                  )}

                  {/* Core Candidate Identification */}
                  <div className="space-y-4">
                    <div className="text-xs uppercase font-mono tracking-wider text-red-700 font-bold">
                      1. Identificação do Candidato
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-red-950">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Insira o seu nome completo..."
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-red-50/40 border border-red-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-600 text-red-950"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-red-950">
                          E-mail de Contacto *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="seuemail@exemplo.com"
                          value={candidateEmail}
                          onChange={(e) => setCandidateEmail(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-red-50/40 border border-red-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-600 text-red-950"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-red-950">
                          Telemóvel / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+258 84 000 0000"
                          value={candidatePhone}
                          onChange={(e) => setCandidatePhone(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-red-50/40 border border-red-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-600 text-red-950"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Opportunity Specific Dynamic Fields */}
                  {selectedOpportunity.formFields && selectedOpportunity.formFields.length > 0 && (
                    <div className="space-y-4 pt-4 border-t border-red-100">
                      <div className="text-xs uppercase font-mono tracking-wider text-red-700 font-bold">
                        2. Dados Específicos da Candidatura
                      </div>

                      {selectedOpportunity.formFields.map((field) => (
                        <div key={field.name} className="space-y-1.5">
                          <label className="text-xs font-semibold text-red-950">
                            {field.label} {field.required && '*'}
                          </label>

                          {field.type === 'select' ? (
                            <select
                              required={field.required}
                              value={dynamicAnswers[field.name] || ''}
                              onChange={(e) => handleDynamicChange(field.name, e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-red-50/40 border border-red-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-600 text-red-950"
                            >
                              <option value="">Seleccione uma opção...</option>
                              {field.options?.map((opt, i) => (
                                <option key={i} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : field.type === 'textarea' ? (
                            <textarea
                              rows={3}
                              required={field.required}
                              placeholder={field.placeholder || 'Preencha este campo...'}
                              value={dynamicAnswers[field.name] || ''}
                              onChange={(e) => handleDynamicChange(field.name, e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-red-50/40 border border-red-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-600 text-red-950"
                            />
                          ) : (
                            <input
                              type={field.type}
                              required={field.required}
                              placeholder={field.placeholder || ''}
                              value={dynamicAnswers[field.name] || ''}
                              onChange={(e) => handleDynamicChange(field.name, e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-red-50/40 border border-red-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-600 text-red-950"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Attachment Simulator */}
                  <div className="space-y-2 pt-2 border-t border-red-100">
                    <label className="text-xs font-semibold text-red-950 block">
                      Anexo de Manuscrito / Fotos de Casting / Portfólio (Opcional - PDF, DOCX, ZIP até 15MB)
                    </label>
                    <div className="border border-dashed border-red-300 rounded-lg p-4 text-center bg-red-50/40 hover:bg-red-50 transition-colors cursor-pointer relative">
                      <input
                        type="file"
                        onChange={handleFakeFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <UploadCloud className="w-6 h-6 text-red-500 mx-auto mb-1" />
                      <div className="text-xs text-red-900 font-medium">
                        {attachedFileName ? (
                          <span className="text-red-700 font-bold">Ficheiro anexado: {attachedFileName}</span>
                        ) : (
                          'Clique para seleccionar ou arraste o seu ficheiro para aqui'
                        )}
                      </div>
                      <div className="text-[10px] text-red-600">PDF, DOCX, JPG ou PNG</div>
                    </div>
                  </div>

                  {/* Submission Trigger */}
                  <div className="pt-4 border-t border-red-100 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeForm}
                      className="px-4 py-2 text-xs font-medium text-red-700 hover:text-red-950"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded transition-colors disabled:opacity-50"
                    >
                      {isSubmitting ? 'A Processar Inscrição...' : 'Submeter Inscrição'}
                    </button>
                  </div>

                </form>
              )}

            </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
};
