import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp, buildShareUrl } from '../context/AppContext';
import { PortfolioCategory, PortfolioItem } from '../types';
import { ShareButtons } from './ShareButtons';
import {
  X,
  ArrowUpRight,
  CheckCircle2,
  Quote as QuoteIcon,
} from 'lucide-react';

export const PortfolioSection: React.FC = () => {
  const { portfolio, activeSection, selectedItemId, navigateTo, setActiveSection } = useApp();
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('todos');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  useEffect(() => {
    if (selectedItemId) {
      const found = portfolio.find((p) => p.id === selectedItemId) || null;
      setSelectedItem(found);
    } else {
      setSelectedItem(null);
    }
  }, [selectedItemId, portfolio]);

  useEffect(() => {
    if (!selectedItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
        navigateTo(activeSection, null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem, activeSection, navigateTo]);

  const openItem = (item: PortfolioItem) => {
    setSelectedItem(item);
    navigateTo(activeSection, item.id);
  };

  const closeItem = () => {
    setSelectedItem(null);
    navigateTo(activeSection, null);
  };

  const categories: { id: PortfolioCategory; label: string }[] = [
    { id: 'todos', label: 'Todos os Projectos' },
    { id: 'publicidade', label: 'Publicidade com Foto' },
    { id: 'cartazes', label: 'Cartazes' },
    { id: 'livros', label: 'Livros Maquetizados' },
    { id: 'capas', label: 'Capas & Design' },
    { id: 'revistas_jornais', label: 'Revistas e Jornais' },
    { id: 'audiovisual', label: 'Audiovisual & Spots' },
    { id: 'cultural', label: 'Projectos Culturais' },
  ];

  const filteredItems =
    activeCategory === 'todos'
      ? portfolio
      : portfolio.filter((item) => item.category === activeCategory);

  const getCategoryLabel = (cat: PortfolioItem['category']): string => {
    switch (cat) {
      case 'publicidade':
        return 'Publicidade com Foto';
      case 'cartazes':
        return 'Cartaz & Identidade';
      case 'livros':
        return 'Livro Maquetizado';
      case 'capas':
        return 'Design de Capa';
      case 'revistas_jornais':
        return 'Revista & Jornal';
      case 'audiovisual':
        return 'Audiovisual';
      case 'cultural':
        return 'Projecto Cultural';
      default:
        return 'G-EL Projecto';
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
            Capítulo 03 · Portfólio de Obras &amp; Produções
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-red-950">
            Galeria organizada de trabalhos realizados.
          </h2>
          <p className="text-base text-red-900/80">
            Uma selecção representativa de livros maquetizados, cartazes artísticos, periódicos, spots publicitários e curadoria de eventos culturais.
          </p>
        </motion.div>

        {/* Category Tabs with sliding active highlight */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white rounded-xl max-w-fit border border-red-200 shadow-2xs">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`relative px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap z-0 ${
                  isActive ? 'text-white font-semibold' : 'text-red-900 hover:text-red-600'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="portfolio-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-red-600 rounded-lg -z-10 shadow-xs"
                  />
                )}
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Adaptive Portfolio Grid */}
        <div
          className={`grid gap-8 ${
            filteredItems.length === 2 || filteredItems.length === 4
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {filteredItems.map((item, index) => (
            <motion.article
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.34,
                delay: Math.min(index * 0.05, 0.2),
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={() => openItem(item)}
              className="group bg-white rounded-xl border border-red-200 overflow-hidden hover:border-red-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div>
                {/* Visual Image container */}
                <div className="relative aspect-[4/3] bg-red-50/70 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-red-950/10 group-hover:bg-red-950/0 transition-colors" />

                  {/* Subtle hover icon */}
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Content Area */}
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-red-800/75 font-mono">
                    <span className="text-red-600 font-semibold">{getCategoryLabel(item.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[140px]">{item.client}</span>
                  </div>

                  <h3 className="text-lg font-bold text-red-950 group-hover:text-red-600 transition-colors leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-red-900/80 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Card Footer tags */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="px-6 pb-5 pt-3 border-t border-red-100 flex items-center justify-between gap-2 text-xs text-red-700"
              >
                <ShareButtons
                  compact
                  url={buildShareUrl('portfolio', item.id)}
                  title={item.title}
                  description={item.description}
                />
                <button
                  type="button"
                  onClick={() => openItem(item)}
                  className="text-xs font-semibold text-red-600 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 whitespace-nowrap"
                >
                  Ficha Técnica <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="p-12 text-center bg-white rounded-xl border border-dashed border-red-300">
            <p className="text-sm font-medium text-red-900">Nenhum projecto encontrado nesta categoria.</p>
          </div>
        )}
      </div>

      {/* Interactive Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeItem}
            className="fixed inset-0 z-50 bg-red-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl border border-red-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              {/* Modal Image Header */}
              <div className="relative aspect-[16/9] sm:aspect-[21/9] bg-red-50/70">
                <img
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={closeItem}
                  className="absolute top-4 right-4 p-2 rounded-full bg-red-700 text-white hover:bg-red-800 transition-colors shadow"
                  aria-label="Fechar ficha técnica"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 sm:p-8 space-y-6">
                {/* Unboxed Metadata */}
                <div className="flex flex-wrap items-center gap-3 text-xs text-red-800 font-mono">
                  <span className="text-red-600 font-bold">{getCategoryLabel(selectedItem.category)}</span>
                  <span aria-hidden="true">/</span>
                  <span>
                    Cliente: <strong className="text-red-950">{selectedItem.client}</strong>
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>Ano: {selectedItem.year}</span>
                </div>

                <h3 className="text-2xl font-bold text-red-950 leading-tight">
                  {selectedItem.title}
                </h3>

                <p className="text-sm text-red-900/90 leading-relaxed">
                  {selectedItem.description}
                </p>

                {/* Deliverables Scope */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs uppercase tracking-wider font-mono font-bold text-red-950">
                    Âmbito &amp; Execução Técnica:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedItem.scope.map((s, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-xs text-red-900 bg-red-50/70 p-2.5 rounded border border-red-100"
                      >
                        <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0" />
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Testimonial if present */}
                {selectedItem.testimonial && (
                  <div className="p-5 bg-red-50 rounded-lg border border-red-200 space-y-2">
                    <QuoteIcon className="w-6 h-6 text-red-600/60" />
                    <p className="text-sm italic text-red-950 leading-relaxed font-editorial">
                      "{selectedItem.testimonial.quote}"
                    </p>
                    <div className="text-xs text-red-800 font-medium pt-1">
                      — {selectedItem.testimonial.author},{' '}
                      <span className="text-red-600">{selectedItem.testimonial.role}</span>
                    </div>
                  </div>
                )}

                {/* Direct Link & Social Share */}
                <div className="pt-4 border-t border-red-100">
                  <ShareButtons
                    url={buildShareUrl('portfolio', selectedItem.id)}
                    title={selectedItem.title}
                    description={selectedItem.description}
                  />
                </div>

                {/* Action */}
                <div className="pt-4 border-t border-red-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-red-800">
                    Deseja um trabalho semelhante para a sua marca ou projecto editorial?
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedItem(null);
                      setActiveSection('contactos');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded transition-colors whitespace-nowrap"
                  >
                    Solicitar Proposta Semelhante
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

