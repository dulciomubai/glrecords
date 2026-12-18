import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp, buildShareUrl } from '../context/AppContext';
import { Publication, PublicationType } from '../types';
import {
  resolvePublicationDisplayDate,
  sortPublicationsNewestFirst,
} from '../utils/publicationSort';
import { sanitizePdfFileName, type PdfDocumentSection } from '../utils/pdfGenerator';
import { triggerPdfDownload } from '../utils/pdfDownload';
import { ShareButtons } from './ShareButtons';
import {
  BookOpen,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  FileCheck,
  Clock,
} from 'lucide-react';

export const PublicationsSection: React.FC = () => {
  const { publications, activeSection, selectedItemId, navigateTo } = useApp();
  const [filterType, setFilterType] = useState<string>('todos');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [readerItem, setReaderItem] = useState<Publication | null>(null);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (selectedItemId) {
      const found = publications.find((p) => p.id === selectedItemId) || null;
      if (found) {
        setReaderItem(found);
        setActivePageIndex(0);
      } else {
        setReaderItem(null);
      }
    } else {
      setReaderItem(null);
    }
  }, [selectedItemId, publications]);

  useEffect(() => {
    if (!readerItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReaderItem(null);
        navigateTo(activeSection, null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [readerItem, activeSection, navigateTo]);

  const filters = [
    { id: 'todos', label: 'Todas as Publicações' },
    { id: 'noticia', label: 'Notícias' },
    { id: 'reportagem', label: 'Reportagens' },
    { id: 'artigo', label: 'Artigos' },
    { id: 'jornal_digital', label: 'Jornais Digitais' },
    { id: 'revista_digital', label: 'Revistas Digitais' },
  ];

  const INITIAL_VISIBLE_PUBLICATIONS = 5;
  const sortedPublications = sortPublicationsNewestFirst(publications);
  const filtered =
    filterType === 'todos'
      ? sortedPublications
      : sortedPublications.filter((p) => p.type === filterType);
  const visiblePublications = showAll
    ? filtered
    : filtered.slice(0, INITIAL_VISIBLE_PUBLICATIONS);
  const hiddenCount = Math.max(0, filtered.length - visiblePublications.length);

  // Use 2-column horizontal spotlight on desktop for the newest item whenever
  // the grid would otherwise leave an empty trailing slot (e.g. 2 or 5 items).
  const promoteFirstToWide =
    visiblePublications.length > 1 && visiblePublications.length % 3 === 2;
  const isSingleHighlight = visiblePublications.length === 1;

  const openReader = (pub: Publication) => {
    setReaderItem(pub);
    setActivePageIndex(0);
    navigateTo(activeSection, pub.id);
  };

  const closeReader = () => {
    setReaderItem(null);
    navigateTo(activeSection, null);
  };

  const getTypeBadgeLabel = (type: PublicationType): string => {
    switch (type) {
      case 'noticia':
        return 'Notícia Institucional';
      case 'reportagem':
        return 'Reportagem Especial';
      case 'artigo':
        return 'Artigo de Opinião';
      case 'jornal_digital':
        return 'Jornal Digital';
      case 'revista_digital':
        return 'Revista Digital';
      default:
        return 'Publicação';
    }
  };

  const handleDownload = (pub: Publication) => {
    if (!pub.downloadAllowed) return;

    const displayDate = resolvePublicationDisplayDate(pub);
    const sections: PdfDocumentSection[] = [];

    if (pub.content && pub.content.trim()) {
      sections.push({ body: pub.content.trim() });
    }

    const extraPages = (pub.digitalPages || [])
      .map((p) => p.trim())
      .filter((p) => p.length > 0 && p !== (pub.content || '').trim());

    if (extraPages.length > 0) {
      extraPages.forEach((pageText, index) => {
        sections.push({
          heading: extraPages.length > 1 ? `Caderno / Secção ${index + 1}` : 'Notas da Edição Digital',
          body: pageText,
        });
      });
    }

    triggerPdfDownload(
      {
        filename: sanitizePdfFileName(pub.pdfFileName, pub.title),
        title: pub.title,
        categoryLabel: getTypeBadgeLabel(pub.type),
        author: pub.author,
        date: displayDate,
        subtitle: pub.excerpt,
        sections,
        footerNotice: 'G-EL Records · Cópia autorizada para arquivo e leitura pessoal.',
      },
      pub.downloadUrl
    );

    setDownloadSuccess(pub.id);
    setTimeout(() => setDownloadSuccess(null), 4000);
  };

  const nonEmptyPages = (readerItem?.digitalPages || []).filter((p) => p.trim().length > 0);
  const safePageIndex = Math.min(activePageIndex, Math.max(0, nonEmptyPages.length - 1));

  return (
    <section className="py-14 sm:py-16 lg:py-20 bg-red-50 border-b border-red-200 text-red-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl space-y-3"
        >
          <div className="text-xs uppercase tracking-widest text-red-600 font-mono font-semibold">
            Informação &amp; Produção Editorial · Mais Recentes Primeiro
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-red-950">
            Publicações, notícias e edições periódicas.
          </h2>
          <p className="text-base text-red-900/80">
            Aceda aos comunicados oficiais, ensaios sobre design e cultura, jornais e revistas digitais com leitor online e descarregamento em PDF autorizado.
          </p>
        </motion.div>

        {/* Filter Bar with animated sliding indicator */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white rounded-xl max-w-fit border border-red-200 shadow-2xs">
          {filters.map((f) => {
            const isActive = filterType === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilterType(f.id);
                  setShowAll(false);
                }}
                className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap z-0 ${
                  isActive ? 'text-white font-semibold' : 'text-red-900 hover:text-red-600'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="pub-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-red-600 rounded-lg -z-10 shadow-xs"
                  />
                )}
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Download Toast Notification */}
        <AnimatePresence>
          {downloadSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-4 bg-red-700 text-white rounded-lg flex items-center justify-between text-xs shadow"
            >
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-white shrink-0" />
                <span>O documento PDF autorizado foi gerado e descarregado para o seu dispositivo!</span>
              </div>
              <span className="font-mono text-red-100 text-[10px] shrink-0">PDF OFICIAL</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Adaptive Publications Grid (Zero desktop orphan gap) */}
        <div
          className={`grid gap-6 lg:gap-8 ${
            visiblePublications.length === 4
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visiblePublications.map((pub, index) => {
            const displayDate = resolvePublicationDisplayDate(pub);
            const isFeaturedWide = index === 0 && (promoteFirstToWide || isSingleHighlight);

            return (
              <motion.article
                key={pub.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.34,
                  delay: Math.min(index * 0.05, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`bg-white rounded-xl border border-red-200 overflow-hidden hover:border-red-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group ${
                  isFeaturedWide
                    ? `${isSingleHighlight ? 'lg:col-span-3' : 'md:col-span-2'} grid grid-cols-1 md:grid-cols-12`
                    : 'flex flex-col justify-between'
                }`}
              >
                {isFeaturedWide ? (
                  <>
                    <button
                      type="button"
                      onClick={() => openReader(pub)}
                      aria-label={`Abrir publicação: ${pub.title}`}
                      className="md:col-span-6 relative aspect-[16/9] md:aspect-auto md:min-h-[280px] w-full bg-red-50/70 overflow-hidden block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    >
                      <img
                        src={pub.coverImage}
                        alt={pub.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-red-950/5 group-hover:bg-red-950/0 transition-colors" />
                    </button>

                    <div className="md:col-span-6 flex flex-col justify-between">
                      <div className="p-6 lg:p-7 space-y-3">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-red-800/80 font-mono">
                          <span className="text-red-600 font-semibold">{getTypeBadgeLabel(pub.type)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1" title="Data e hora de publicação">
                            <Clock className="w-3 h-3 text-red-500" />
                            <span>{displayDate}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{pub.readTime}</span>
                        </div>

                        <h3 className="text-xl lg:text-2xl font-bold text-red-950 leading-snug">
                          <button
                            type="button"
                            onClick={() => openReader(pub)}
                            className="text-left hover:text-red-600 transition-colors focus:outline-none focus-visible:underline"
                          >
                            {pub.title}
                          </button>
                        </h3>

                        <p className="text-sm text-red-900/80 line-clamp-4 leading-relaxed">
                          {pub.excerpt}
                        </p>
                      </div>

                      <div className="px-6 lg:px-7 pb-5 pt-3 border-t border-red-100 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => openReader(pub)}
                            className="flex items-center gap-1.5 font-semibold text-red-950 hover:text-red-600 transition-colors"
                          >
                            <BookOpen className="w-4 h-4 text-red-600" />
                            <span>Ler Online</span>
                          </button>

                          {pub.downloadAllowed && (
                            <button
                              type="button"
                              onClick={() => handleDownload(pub)}
                              className="flex items-center gap-1.5 text-red-700 hover:text-white transition-colors bg-red-50 hover:bg-red-600 px-3 py-1.5 rounded border border-red-200 font-medium"
                              title={`Descarregar ${sanitizePdfFileName(pub.pdfFileName, pub.title)}`}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Descarregar PDF</span>
                            </button>
                          )}
                        </div>

                        <div className="pt-2 border-t border-red-50 flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-red-500">Partilhar:</span>
                          <ShareButtons
                            compact
                            url={buildShareUrl('publicacoes', pub.id)}
                            title={pub.title}
                            description={pub.excerpt}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      {/* Clickable Cover Image Frame */}
                      <button
                        type="button"
                        onClick={() => openReader(pub)}
                        aria-label={`Abrir publicação: ${pub.title}`}
                        className="relative aspect-[16/9] w-full bg-red-50/70 overflow-hidden block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                      >
                        <img
                          src={pub.coverImage}
                          alt={pub.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-red-950/5 group-hover:bg-red-950/0 transition-colors" />
                      </button>

                      <div className="p-6 space-y-3">
                        {/* Metadata with Date & Hour */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-red-800/80 font-mono">
                          <span className="text-red-600 font-semibold">{getTypeBadgeLabel(pub.type)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1" title="Data e hora de publicação">
                            <Clock className="w-3 h-3 text-red-500" />
                            <span>{displayDate}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{pub.readTime}</span>
                        </div>

                        <h3 className="text-lg font-bold text-red-950 leading-snug">
                          <button
                            type="button"
                            onClick={() => openReader(pub)}
                            className="text-left hover:text-red-600 transition-colors focus:outline-none focus-visible:underline"
                          >
                            {pub.title}
                          </button>
                        </h3>

                        <p className="text-xs text-red-900/80 line-clamp-3 leading-relaxed">
                          {pub.excerpt}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="px-6 pb-5 pt-3 border-t border-red-100 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => openReader(pub)}
                          className="flex items-center gap-1.5 font-semibold text-red-950 hover:text-red-600 transition-colors"
                        >
                          <BookOpen className="w-4 h-4 text-red-600" />
                          <span>Ler Online</span>
                        </button>

                        {pub.downloadAllowed && (
                          <button
                            type="button"
                            onClick={() => handleDownload(pub)}
                            className="flex items-center gap-1.5 text-red-700 hover:text-white transition-colors bg-red-50 hover:bg-red-600 px-3 py-1.5 rounded border border-red-200 font-medium"
                            title={`Descarregar ${sanitizePdfFileName(pub.pdfFileName, pub.title)}`}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Descarregar PDF</span>
                          </button>
                        )}
                      </div>

                      <div className="pt-2 border-t border-red-50 flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-red-500">Partilhar:</span>
                        <ShareButtons
                          compact
                          url={buildShareUrl('publicacoes', pub.id)}
                          title={pub.title}
                          description={pub.excerpt}
                        />
                      </div>
                    </div>
                  </>
                )}
              </motion.article>
            );
          })}
        </div>

        {/* Empty filter state */}
        {visiblePublications.length === 0 && (
          <div className="p-10 text-center bg-white rounded-xl border border-dashed border-red-300">
            <p className="text-sm font-medium text-red-900">Nenhuma publicação encontrada nesta categoria.</p>
          </div>
        )}

        {/* Show More / Show Less Toggle */}
        {filtered.length > INITIAL_VISIBLE_PUBLICATIONS && (
          <div className="flex justify-center pt-2">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowAll((prev) => !prev)}
              data-testid="publications-toggle-more"
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-wider text-red-700 bg-white hover:bg-red-600 hover:text-white border-2 border-red-200 hover:border-red-600 rounded-lg shadow-xs transition-colors"
            >
              <span>{showAll ? 'Ver menos' : `Ver mais (${hiddenCount})`}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showAll ? 'rotate-180' : ''}`} />
            </motion.button>
          </div>
        )}
      </div>

      {/* Interactive Online Reader Modal */}
      <AnimatePresence>
        {readerItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeReader}
            className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl border border-red-200 max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl"
            >
              {/* Reader Header */}
              <div className="bg-red-700 text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-red-800">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-red-100 truncate">
                    {getTypeBadgeLabel(readerItem.type)} · {resolvePublicationDisplayDate(readerItem)}
                  </div>
                  <h4 className="text-sm font-bold truncate">
                    {readerItem.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  {readerItem.downloadAllowed && (
                    <button
                      type="button"
                      onClick={() => handleDownload(readerItem)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-50 text-red-700 font-bold text-xs rounded transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Descarregar PDF</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeReader}
                    className="p-1.5 text-red-100 hover:text-white rounded"
                    aria-label="Fechar leitor"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Reader Body with Page Simulator */}
              <div className="p-4 sm:p-10 overflow-y-auto bg-red-50/40 flex-1 space-y-6">
                <div className="max-w-2xl mx-auto bg-white p-6 sm:p-12 rounded border border-red-200 shadow-sm space-y-6 min-h-[380px]">
                  {/* Editorial Paper Header */}
                  <div className="space-y-2 border-b border-red-100 pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-red-600 font-mono">
                      <span className="font-semibold uppercase">{getTypeBadgeLabel(readerItem.type)}</span>
                      {nonEmptyPages.length > 0 && (
                        <span>PÁGINA {safePageIndex + 1} DE {nonEmptyPages.length}</span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-red-950 font-editorial leading-snug">
                      {readerItem.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-red-700 font-mono">
                      <span>{readerItem.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{resolvePublicationDisplayDate(readerItem)}</span>
                    </div>
                  </div>

                  {nonEmptyPages.length > 0 ? (
                    <motion.div
                      key={safePageIndex}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.18 }}
                      className="prose max-w-none font-editorial text-red-950 text-base sm:text-lg leading-relaxed whitespace-pre-line"
                    >
                      {nonEmptyPages[safePageIndex]}
                    </motion.div>
                  ) : (
                    <div className="text-base text-red-950 leading-relaxed whitespace-pre-line font-editorial">
                      {readerItem.content || readerItem.excerpt}
                    </div>
                  )}
                </div>

                {/* Page Navigator */}
                {nonEmptyPages.length > 1 && (
                  <div className="max-w-2xl mx-auto flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={safePageIndex === 0}
                      onClick={() => setActivePageIndex((prev) => Math.max(0, prev - 1))}
                      className="flex items-center gap-1 text-xs font-semibold px-4 py-2 bg-white border border-red-200 rounded text-red-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-red-50"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Página Anterior</span>
                    </button>

                    <div className="text-xs font-mono text-red-700">
                      Página {safePageIndex + 1} / {nonEmptyPages.length}
                    </div>

                    <button
                      type="button"
                      disabled={safePageIndex === nonEmptyPages.length - 1}
                      onClick={() =>
                        setActivePageIndex((prev) => Math.min(nonEmptyPages.length - 1, prev + 1))
                      }
                      className="flex items-center gap-1 text-xs font-semibold px-4 py-2 bg-white border border-red-200 rounded text-red-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-red-50"
                    >
                      <span>Próxima Página</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Reader Footer Notice & Share */}
              <div className="px-6 py-3.5 bg-white border-t border-red-100 text-[11px] text-red-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <ShareButtons
                  url={buildShareUrl('publicacoes', readerItem.id)}
                  title={readerItem.title}
                  description={readerItem.excerpt}
                />
                <span className="font-mono text-red-600 shrink-0">ID: {readerItem.id}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

