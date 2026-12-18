import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { SectionId } from '../types';
import { ArrowRight, Menu, X, ArrowUpRight, Heart } from 'lucide-react';

const MENU_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'sobre', label: 'Sobre Nós' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'portfolio', label: 'Portfólio' },
  { id: 'publicacoes', label: 'Publicações' },
  { id: 'multimedia', label: 'Multimédia' },
  { id: 'biblioteca', label: 'Biblioteca Digital' },
  { id: 'inscricoes', label: 'Inscrições' },
  { id: 'contactos', label: 'Contactos' },
];

export const HeroSection: React.FC = () => {
  const { activeSection, setActiveSection, openDonationModal } = useApp();
  const [heroMenuOpen, setHeroMenuOpen] = useState(false);

  useEffect(() => {
    if (!heroMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHeroMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [heroMenuOpen]);

  const handleMenuSelect = (id: SectionId) => {
    setHeroMenuOpen(false);
    setActiveSection(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="relative bg-red-50 text-red-950 overflow-hidden border-b border-red-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8 sm:pt-6 sm:pb-10 relative z-10">
        {/* Official G-EL Records Banner placed directly below the navbar logo */}
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full rounded-xl overflow-hidden border-2 border-red-200 bg-white group shadow-lg hover:shadow-xl hover:border-red-300 transition-all duration-300"
        >
          <img
            src="/assets/aistudio/SAVE_20261218_112304_5d434b6b.jpg"
            alt="G-EL Records — Agência de Comunicação, Publicidade e Produção Cultural"
            className="w-full h-auto block transition-transform duration-700 ease-out group-hover:scale-[1.015]"
          />
        </motion.div>

        {/* Action Buttons + Menu Icon placed side-by-side beneath the banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleMenuSelect('servicos')}
            className="flex items-center gap-2 px-6 py-3 sm:py-3.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm hover:shadow-md transition-colors whitespace-nowrap shrink-0 group cursor-pointer"
          >
            <span>Descobrir Nossos Serviços</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </motion.button>

          <div className="inline-flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleMenuSelect('portfolio')}
              className="flex items-center gap-2 px-5 py-3 sm:py-3.5 text-sm font-semibold text-red-700 hover:bg-red-100 hover:border-red-300 bg-white border border-red-200 rounded-lg shadow-2xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver Portfólio</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setHeroMenuOpen((prev) => !prev)}
              aria-label={heroMenuOpen ? 'Fechar menu principal' : 'Abrir menu principal'}
              aria-expanded={heroMenuOpen}
              title="Menu de navegação"
              data-testid="hero-menu-button"
              className={`inline-flex items-center justify-center p-3 sm:p-3.5 rounded-lg border transition-colors shrink-0 shadow-2xs cursor-pointer ${
                heroMenuOpen
                  ? 'bg-red-600 text-white border-red-600 shadow-sm'
                  : 'bg-white text-red-800 border-red-200 hover:bg-red-100 hover:border-red-300'
              }`}
            >
              {heroMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </motion.div>

        {/* Navigation Menu Panel triggered from the menu icon beside Ver Portfólio */}
        <AnimatePresence>
          {heroMenuOpen && (
            <motion.div
              data-testid="hero-menu-panel"
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-5 max-w-3xl mx-auto bg-white border border-red-200 rounded-xl p-4 sm:p-5 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-red-100 pb-2.5">
                  <span className="text-xs font-mono uppercase tracking-wider font-semibold text-red-600">
                    Menu de Navegação
                  </span>
                  <button
                    type="button"
                    onClick={() => setHeroMenuOpen(false)}
                    className="text-xs font-semibold text-red-700 hover:text-red-950"
                  >
                    Fechar
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs sm:text-sm font-medium">
                  {MENU_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleMenuSelect(item.id)}
                      className={`group flex items-center justify-between text-left px-3 py-2.5 rounded-lg transition-colors whitespace-nowrap truncate ${
                        activeSection === item.id
                          ? 'bg-red-600 text-white font-semibold'
                          : 'bg-red-50/60 text-red-900 hover:bg-red-100'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <ArrowRight
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                          activeSection === item.id ? 'text-white' : 'text-red-400 group-hover:text-red-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div className="pt-3 border-t border-red-100 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleMenuSelect('contactos')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-800 bg-white border border-red-300 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <span>Solicitar Orçamento</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroMenuOpen(false);
                      openDonationModal();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                  >
                    <Heart className="w-3.5 h-3.5 fill-white" />
                    <span>Doar para Apoiar a Equipa</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

