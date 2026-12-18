import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { INITIAL_SERVICES } from '../data/initialData';
import {
  Check,
  Calculator,
  FileText,
  MessageCircle,
} from 'lucide-react';

export const ServicesSection: React.FC = () => {
  const { setActiveSection } = useApp();

  const [selectedServices, setSelectedServices] = useState<string[]>([
    'maquetizacao-paginacao',
  ]);
  const [estimatedPages, setEstimatedPages] = useState<number>(180);
  const [videoDuration, setVideoDuration] = useState<string>('spot_45s');
  const [includeISBN, setIncludeISBN] = useState<boolean>(true);
  const [notes, setNotes] = useState<string>('');

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const generateWhatsAppMessage = () => {
    const serviceNames = selectedServices
      .map((id) => INITIAL_SERVICES.find((s) => s.id === id)?.title)
      .filter(Boolean)
      .join(', ');

    const text = `Olá G-EL Records! Gostaria de solicitar um orçamento formal para os seguintes serviços:
- Serviços: ${serviceNames || 'Nenhum seleccionado'}
${selectedServices.includes('maquetizacao-paginacao') ? `- Páginas estimadas: ${estimatedPages}` : ''}
${selectedServices.includes('audiovisual-cinema') || selectedServices.includes('spots-publicitarios') ? `- Duração prevista: ${videoDuration}` : ''}
${includeISBN ? '- Com gestão de ISBN e Depósito Legal' : ''}
${notes ? `- Detalhes: ${notes}` : ''}

Agradeço o envio da proposta e disponibilidade da vossa equipa.`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/258833594220?text=${encoded}`, '_blank');
  };

  const handleSendToQuoteForm = () => {
    setActiveSection('contactos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-16 lg:py-20 bg-red-50 border-b border-red-200 text-red-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 lg:space-y-16">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="max-w-2xl space-y-3">
            <div className="text-xs uppercase tracking-widest text-red-600 font-mono font-semibold">
              Capítulo 02 · Carteira de Especialidades
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-red-950">
              Soluções integradas de comunicação, editorial e audiovisual.
            </h2>
            <p className="text-base text-red-900/80">
              Da tipografia pura aos acabamentos de cinema: cobrimos todas as fases de produção com competência técnica interna e sem intermediários.
            </p>
          </div>

          <div className="shrink-0">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setActiveSection('contactos');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shadow-sm"
            >
              Pedir Orçamento Detalhado
            </motion.button>
          </div>
        </motion.div>

        {/* 8 Core Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {INITIAL_SERVICES.map((service, index) => {
            const isSelected = selectedServices.includes(service.id);
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.32,
                  delay: Math.min(index * 0.04, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`bg-white p-6 rounded-xl border transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg ${
                  isSelected
                    ? 'border-red-600 shadow-sm ring-1 ring-red-600/30'
                    : 'border-red-200 hover:border-red-400'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                      {service.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleService(service.id)}
                      className={`text-[11px] font-mono px-2 py-1 rounded transition-colors ${
                        isSelected
                          ? 'bg-red-600 text-white font-semibold'
                          : 'bg-red-50 hover:bg-red-100 text-red-800'
                      }`}
                      title="Seleccionar para cálculo de estimativa"
                    >
                      {isSelected ? '✓ Seleccionado' : '+ Estimar'}
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-red-950 leading-snug">
                    {service.title}
                  </h3>

                  <p className="text-xs text-red-900/80 leading-relaxed">
                    {service.description}
                  </p>

                  <div className="pt-2 border-t border-red-100 space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider text-red-500 font-mono font-semibold">
                      Entregáveis:
                    </div>
                    {service.deliverables.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-xs text-red-900/90">
                        <Check className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-red-100">
                  <button
                    type="button"
                    onClick={() => toggleService(service.id)}
                    className="w-full py-1.5 text-xs text-center font-medium text-red-700 hover:text-red-950 transition-colors"
                  >
                    {isSelected ? 'Remover da Selecção' : 'Adicionar ao Orçamento'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive Service Configurator / Quick Estimator */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white text-red-950 p-8 sm:p-10 rounded-xl border-2 border-red-200 space-y-8 shadow-sm"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-red-100 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-red-600 font-semibold">
                <Calculator className="w-4 h-4 text-red-600" />
                <span>Simulador de Produção & Orçamento Directo</span>
              </div>
              <h3 className="text-xl font-bold text-red-950">
                Personalize os seus requisitos e receba resposta prioritária
              </h3>
            </div>
            <div className="text-xs text-red-700 font-mono font-semibold bg-red-50 px-3 py-1 rounded border border-red-200">
              {selectedServices.length} {selectedServices.length === 1 ? 'serviço seleccionado' : 'serviços seleccionados'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
            
            {/* Column 1: Selected Services checklist */}
            <div className="space-y-3">
              <label className="text-xs uppercase tracking-wider font-mono text-red-600 font-semibold">
                1. Serviços Activos na Simulação
              </label>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-2">
                {INITIAL_SERVICES.map(s => (
                  <label key={s.id} className="flex items-center gap-2 text-xs text-red-900 hover:text-red-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedServices.includes(s.id)}
                      onChange={() => toggleService(s.id)}
                      className="rounded border-red-300 accent-red-600 bg-white"
                    />
                    <span className="truncate">{s.title}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Column 2: Parameters */}
            <div className="space-y-4">
              <label className="text-xs uppercase tracking-wider font-mono text-red-600 font-semibold">
                2. Parâmetros Específicos
              </label>

              {selectedServices.includes('maquetizacao-paginacao') && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-red-900">
                    <span>Estimativa de Páginas (Livro/Revista):</span>
                    <span className="font-mono text-red-700 font-bold">{estimatedPages} págs</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="600"
                    step="10"
                    value={estimatedPages}
                    onChange={(e) => setEstimatedPages(Number(e.target.value))}
                    className="w-full accent-red-600 cursor-pointer"
                  />
                </div>
              )}

              {(selectedServices.includes('audiovisual-cinema') || selectedServices.includes('spots-publicitarios')) && (
                <div className="space-y-1.5">
                  <label className="text-xs text-red-900">Duração / Formato Audiovisual:</label>
                  <select
                    value={videoDuration}
                    onChange={(e) => setVideoDuration(e.target.value)}
                    className="w-full bg-white border border-red-200 rounded px-3 py-2 text-xs text-red-950 focus:border-red-600 focus:outline-none"
                  >
                    <option value="spot_30s">Spot TV/Web 30 Segundos</option>
                    <option value="spot_45s">Spot TV/Rádio 45 Segundos</option>
                    <option value="institucional_3min">Vídeo Institucional (2 a 4 minutos)</option>
                    <option value="documentario_curto">Média-metragem Documental (&gt; 15 min)</option>
                  </select>
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-red-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeISBN}
                  onChange={(e) => setIncludeISBN(e.target.checked)}
                  className="rounded border-red-300 accent-red-600 bg-white"
                />
                <span>Incluir Gestão Legal de ISBN e Depósito Legal</span>
              </label>
            </div>

            {/* Column 3: Actions & WhatsApp */}
            <div className="space-y-4 flex flex-col justify-between">
              <div>
                <label className="text-xs uppercase tracking-wider font-mono text-red-600 font-semibold block mb-2">
                  3. Enviar Estimativa
                </label>
                <textarea
                  rows={2}
                  placeholder="Observações adicionais ou prazos desejados..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-white border border-red-200 rounded p-2.5 text-xs text-red-950 placeholder-red-400 focus:border-red-600 focus:outline-none"
                />
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={handleSendToQuoteForm}
                  className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 shadow-xs"
                >
                  <FileText className="w-4 h-4" />
                  <span>Preencher Proposta Formal</span>
                </button>
                <button
                  onClick={generateWhatsAppMessage}
                  className="w-full py-2 px-4 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-xs rounded transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-red-600" />
                  <span>Enviar Estimativa via WhatsApp</span>
                </button>
              </div>
            </div>

          </div>
        </motion.div>

      </div>
    </section>
  );
};
