import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { useApp } from '../context/AppContext';
import { SectionId } from '../types';
import { computeNextHeaderScrollState, HeaderScrollState } from '../utils/headerScroll';
import {
  Menu,
  X,
  ArrowUpRight,
  Heart,
  ArrowLeft,
  Home,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeSection,
    canGoBack,
    setActiveSection,
    goBack,
    goHome,
    openDonationModal,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const scrollStateRef = useRef<HeaderScrollState>({ isHidden: false, lastScrollY: 0 });

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const initialY = Math.max(0, window.scrollY);
    scrollStateRef.current.lastScrollY = initialY;
    setHasScrolled(initialY > 16);
    if (mobileMenuOpen) {
      scrollStateRef.current.isHidden = false;
      setIsHeaderHidden(false);
    }

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      setHasScrolled(currentY > 16);

      const next = computeNextHeaderScrollState(scrollStateRef.current, currentY, {
        forceVisible: mobileMenuOpen,
      });
      if (
        next.isHidden !== scrollStateRef.current.isHidden ||
        next.lastScrollY !== scrollStateRef.current.lastScrollY
      ) {
        scrollStateRef.current = next;
        setIsHeaderHidden(next.isHidden);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen]);

  const navLinks: { id: SectionId; label: string }[] = [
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

  const handleNavClick = (id: SectionId) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    scrollStateRef.current = { isHidden: false, lastScrollY: 0 };
    setIsHeaderHidden(false);
    setHasScrolled(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackClick = () => {
    setMobileMenuOpen(false);
    scrollStateRef.current = { isHidden: false, lastScrollY: 0 };
    setIsHeaderHidden(false);
    setHasScrolled(false);
    goBack();
  };

  const handleHomeClick = () => {
    setMobileMenuOpen(false);
    scrollStateRef.current = { isHidden: false, lastScrollY: 0 };
    setIsHeaderHidden(false);
    setHasScrolled(false);
    goHome();
  };

  return (
    <>
      <AnimatePresence>
        {hasScrolled && !mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: isHeaderHidden ? 4 : 64, scale: 0.96 }}
            animate={{ opacity: 1, y: isHeaderHidden ? 12 : 72, scale: 1 }}
            exit={{ opacity: 0, y: isHeaderHidden ? 4 : 64, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            aria-label="Navegação rápida ao rolar"
            className="fixed top-0 left-3 sm:left-4 z-40 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1 rounded-lg border border-red-200 shadow-lg"
          >
            <button
              type="button"
              onClick={handleBackClick}
              disabled={!canGoBack}
              aria-label="Voltar"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                canGoBack
                  ? 'bg-red-50 text-red-800 hover:bg-red-600 hover:text-white'
                  : 'text-red-300 cursor-not-allowed'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar</span>
            </button>
            <button
              type="button"
              onClick={handleHomeClick}
              aria-label="Home"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                activeSection === 'inicio'
                  ? 'bg-red-600 text-white'
                  : 'bg-red-50 text-red-800 hover:bg-red-600 hover:text-white'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <header
        data-header-hidden={isHeaderHidden ? 'true' : 'false'}
        className={`sticky top-0 z-40 bg-red-50 border-b border-red-200 text-red-950 transition-transform duration-300 ease-out will-change-transform ${
          isHeaderHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0 pointer-events-auto'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 lg:h-16 gap-2 lg:gap-3">
            {/* Zone 1: Brand Logo */}
            <button
              type="button"
              onClick={handleHomeClick}
              aria-label="G-EL Records — Ir para o início"
              className="flex items-center text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded shrink-0"
            >
              <span className="relative block w-[124px] h-[46px] sm:w-[138px] sm:h-[52px] xl:w-[146px] xl:h-[56px] overflow-hidden rounded transition-transform duration-200 group-hover:scale-[1.02]">
                <img
                  src="/assets/aistudio/IMG-20261218-WA0126_84ce4f5a.jpg"
                  alt="G-EL Records · Agência de Publicidade"
                  className="absolute max-w-none w-[154.3%] h-auto -left-[38%] -top-[141%] select-none pointer-events-none mix-blend-multiply"
                />
              </span>
            </button>

            {/* Zone 2: Desktop Navigation Links (Visible 1024px+ / lg+) */}
            <nav
              aria-label="Navegação principal"
              className="hidden lg:flex items-center lg:gap-2.5 xl:gap-3.5 2xl:gap-4 text-[11px] xl:text-xs uppercase tracking-wider font-medium text-red-900"
            >
              {navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNavClick(link.id)}
                    className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 hover:text-red-600 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-600 rounded-xs ${
                      isActive ? 'text-red-600 font-bold' : 'text-red-900'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Desktop Top-Right Actions (Quote & Donate) */}
            <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleNavClick('contactos')}
                className="flex items-center gap-1 px-2.5 xl:px-3 py-1.5 xl:py-2 text-[11px] xl:text-xs font-semibold text-red-800 bg-white border border-red-300 hover:bg-red-600 hover:text-white hover:border-red-600 rounded transition-colors whitespace-nowrap shrink-0"
              >
                <span>Orçamento</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={openDonationModal}
                aria-label="Doar para ajudar a equipa"
                title="Apoiar a equipa da G-EL Records com uma doação"
                className="flex items-center gap-1.5 px-3 xl:px-3.5 py-1.5 xl:py-2 text-[11px] xl:text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <Heart className="w-3.5 h-3.5 fill-white" />
                <span>Doar</span>
              </button>
            </div>

            {/* Mobile / Tablet Top-Right Controls (< 1024px) */}
            <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={openDonationModal}
                aria-label="Doar para ajudar a equipa"
                className="flex items-center gap-1 px-2.5 sm:px-3 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <Heart className="w-3.5 h-3.5 fill-white" />
                <span>Doar</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-red-900 hover:text-red-600 rounded border border-red-200 bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                aria-label="Abrir menu principal"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Scroll Progress Hairline Indicator */}
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full bg-red-600 origin-left pointer-events-none"
          aria-hidden="true"
        />

        {/* Animated Mobile / Tablet Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="lg:hidden overflow-hidden border-t border-red-200 bg-white"
            >
              <div className="px-4 pt-3 pb-6 space-y-2">
                <div className="grid grid-cols-2 gap-1 text-sm font-medium text-red-900">
                  {navLinks.map((link) => (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => handleNavClick(link.id)}
                      className={`text-left px-3 py-2.5 rounded transition-colors ${
                        activeSection === link.id
                          ? 'bg-red-600 text-white font-semibold'
                          : 'hover:bg-red-50 text-red-900'
                      }`}
                    >
                      {link.label}
                    </button>
                  ))}
                </div>

                <div className="pt-3 border-t border-red-100 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openDonationModal();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded uppercase tracking-wider"
                  >
                    <Heart className="w-4 h-4 fill-white" />
                    <span>Doar para Apoiar a Equipa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('contactos')}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold text-red-800 bg-white border border-red-300 hover:bg-red-50 rounded uppercase tracking-wider"
                  >
                    <span>Solicitar Orçamento</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

