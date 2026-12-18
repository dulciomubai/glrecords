import React from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { PortfolioSection } from './components/PortfolioSection';
import { PublicationsSection } from './components/PublicationsSection';
import { MultimediaSection } from './components/MultimediaSection';
import { DigitalLibrarySection } from './components/DigitalLibrarySection';
import { OpportunitiesSection } from './components/OpportunitiesSection';
import { ContactSection } from './components/ContactSection';
import { TeamSection } from './components/TeamSection';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { DonationModal } from './components/DonationModal';
import { AssistantWidget } from './components/AssistantWidget';

const sectionMotionProps = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
};

const MainContent: React.FC = () => {
  const { activeSection } = useApp();

  // If Admin section is selected, show Admin Dashboard view exclusively
  if (activeSection === 'admin') {
    return (
      <main className="min-h-screen bg-red-50">
        <AnimatePresence mode="wait">
          <motion.div key="admin" {...sectionMotionProps}>
            <AdminDashboard />
          </motion.div>
        </AnimatePresence>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <AnimatePresence mode="wait">
        {activeSection === 'inicio' && (
          <motion.div key="inicio" {...sectionMotionProps}>
            <div id="inicio"><HeroSection /></div>
            <div id="publicacoes"><PublicationsSection /></div>
            <div id="corpo-administrativo"><TeamSection /></div>
          </motion.div>
        )}

        {activeSection === 'sobre' && (
          <motion.div key="sobre" id="sobre" {...sectionMotionProps}>
            <AboutSection />
            <ServicesSection />
            <ContactSection />
          </motion.div>
        )}

        {activeSection === 'servicos' && (
          <motion.div key="servicos" id="servicos" {...sectionMotionProps}>
            <ServicesSection />
            <PortfolioSection />
            <ContactSection />
          </motion.div>
        )}

        {activeSection === 'portfolio' && (
          <motion.div key="portfolio" id="portfolio" {...sectionMotionProps}>
            <PortfolioSection />
            <ServicesSection />
            <ContactSection />
          </motion.div>
        )}

        {activeSection === 'publicacoes' && (
          <motion.div key="publicacoes" id="publicacoes" {...sectionMotionProps}>
            <PublicationsSection />
            <DigitalLibrarySection />
            <ContactSection />
          </motion.div>
        )}

        {activeSection === 'multimedia' && (
          <motion.div key="multimedia" id="multimedia" {...sectionMotionProps}>
            <MultimediaSection />
            <PortfolioSection />
            <ContactSection />
          </motion.div>
        )}

        {activeSection === 'biblioteca' && (
          <motion.div key="biblioteca" id="biblioteca" {...sectionMotionProps}>
            <DigitalLibrarySection />
            <PublicationsSection />
            <ContactSection />
          </motion.div>
        )}

        {activeSection === 'inscricoes' && (
          <motion.div key="inscricoes" id="inscricoes" {...sectionMotionProps}>
            <OpportunitiesSection />
            <AboutSection />
            <ContactSection />
          </motion.div>
        )}

        {activeSection === 'contactos' && (
          <motion.div key="contactos" id="contactos" {...sectionMotionProps}>
            <ContactSection />
            <ServicesSection />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <div className="min-h-screen bg-red-50 flex flex-col text-red-950 selection:bg-red-600 selection:text-white font-sans">
          <Navbar />
          <div className="flex-1">
            <MainContent />
          </div>
          <Footer />
          <DonationModal />
          <AssistantWidget />
        </div>
      </AppProvider>
    </MotionConfig>
  );
}

