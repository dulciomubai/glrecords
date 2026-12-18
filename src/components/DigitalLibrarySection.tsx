import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp, buildShareUrl } from '../context/AppContext';
import { LibraryBook } from '../types';
import { sanitizePdfFileName, type PdfDocumentSection } from '../utils/pdfGenerator';
import { triggerPdfDownload } from '../utils/pdfDownload';
import { ShareButtons } from './ShareButtons';
import {
  Search,
  Download,
  Eye,
  X,
  ShieldAlert,
  FileCheck2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const DigitalLibrarySection: React.FC = () => {
  const { library, activeSection, selectedItemId, navigateTo } = useApp();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [readingBook, setReadingBook] = useState<LibraryBook | null>(null);
  const [currentSampleIndex, setCurrentSampleIndex] = useState<number>(0);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (selectedItemId) {
      const found = library.find((b) => b.id === selectedItemId) || null;
      if (found) {
        setReadingBook(found);
        setCurrentSampleIndex(0);
      } else {
        setReadingBook(null);
      }
    } else {
      setReadingBook(null);
    }
  }, [selectedItemId, library]);

  useEffect(() => {
    if (!readingBook) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReadingBook(null);
        navigateTo(activeSection, null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [readingBook, activeSection, navigateTo]);

  const categories = [
    { id: 'todos', label: 'Todo o Catálogo' },
    { id: 'livro', label: 'Livros' },
    { id: 'antologia', label: 'Antologias' },
    { id: 'revista_literaria', label: 'Revistas Literárias' },
    { id: 'ensaio', label: 'Ensaios Técnicos' },
  ];

  const filteredBooks = library.filter((b) => {
    const matchesCategory = selectedCategory === 'todos' || b.category === selectedCategory;
    const matchesSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.isbn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.synopsis.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const openBookReader = (book: LibraryBook) => {
    setReadingBook(book);
    setCurrentSampleIndex(0);
    navigateTo(activeSection, book.id);
  };

  const closeBookReader = () => {
    setReadingBook(null);
    navigateTo(activeSection, null);
  };

  const handleDownloadBook = (book: LibraryBook) => {
    if (!book.downloadAllowed) return;

    const sections: PdfDocumentSection[] = [
      {
        heading: 'Sinopse Editorial',
        body: book.synopsis,
      },
      ...book.samplePages.map((p) => ({
        heading: p.title,
        body: p.content,
      })),
    ];

    triggerPdfDownload(
      {
        filename: sanitizePdfFileName(`${book.title}_GEL_Editorial`, book.id),
        title: book.title,
        categoryLabel: `Biblioteca Digital · ${book.category.replace('_', ' ')}`,
        author: book.author,
        date: `${book.year} · ISBN: ${book.isbn}`,
        subtitle: `${book.pages} páginas · ${book.rightsNotice}`,
        sections,
        footerNotice: book.rightsNotice,
      },
      book.downloadUrl
    );

    setDownloadSuccess(book.id);
    setTimeout(() => setDownloadSuccess(null), 4000);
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
            Capítulo 06 · Acervo &amp; Biblioteca Digital
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-red-950">
            Catálogo de livros, antologias e edições editoriais.
          </h2>
          <p className="text-base text-red-900/80">
            Consulte a ficha bibliográfica detalhada, pesquise por autor ou ISBN, leia excertos no nosso leitor digital e descarregue obras em PDF conforme a respectiva licença.
          </p>
        </motion.div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-red-200 shadow-sm">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-red-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por título, autor, ISBN ou tema..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-red-50/50 border border-red-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-600 text-red-950 placeholder-red-400"
            />
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((c) => {
              const isActive = selectedCategory === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCategory(c.id)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap z-0 ${
                    isActive ? 'text-white font-semibold' : 'text-red-900 hover:text-red-600'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="library-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-red-600 rounded-lg -z-10 shadow-xs"
                    />
                  )}
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Download Toast */}
        <AnimatePresence>
          {downloadSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-4 bg-red-700 text-white rounded-lg flex items-center justify-between text-xs shadow"
            >
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-white shrink-0" />
                <span>O ficheiro PDF da obra editorial foi descarregado em conformidade com as directrizes de direitos de autor.</span>
              </div>
              <span className="font-mono text-red-100 text-[11px] shrink-0">BIBLIOTECA G-EL</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Books Grid */}
        <div
          className={`grid gap-8 ${
            filteredBooks.length === 3
              ? 'grid-cols-1 md:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {filteredBooks.map((book, index) => (
            <motion.article
              key={book.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.34,
                delay: Math.min(index * 0.05, 0.2),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="bg-white rounded-xl border border-red-200 overflow-hidden flex flex-col justify-between hover:border-red-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group"
            >
              <div>
                {/* Clickable Book Cover Frame */}
                <button
                  type="button"
                  onClick={() => openBookReader(book)}
                  aria-label={`Abrir obra: ${book.title}`}
                  className="relative aspect-[3/4] w-full bg-red-50/70 border-b border-red-100 overflow-hidden flex items-center justify-center p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  <img
                    src={book.coverImage}
                    alt={`Capa do livro ${book.title}`}
                    className="w-full h-full object-cover rounded shadow-md border border-red-200 transition-transform duration-300 group-hover:scale-[1.03]"
                    referrerPolicy="no-referrer"
                  />

                  {/* File Format Badge */}
                  <div className="absolute top-3 left-3 bg-red-600 text-white font-mono text-[10px] px-2 py-0.5 rounded shadow-xs">
                    {book.fileFormat} · {book.pages} PÁGS
                  </div>
                </button>

                <div className="p-5 space-y-3">
                  <div className="text-xs text-red-700 font-mono flex items-center justify-between">
                    <span className="text-red-600 font-semibold capitalize">{book.category}</span>
                    <span>{book.year}</span>
                  </div>

                  <h3 className="text-base font-bold text-red-950 leading-snug font-editorial">
                    <button
                      type="button"
                      onClick={() => openBookReader(book)}
                      className="text-left hover:text-red-600 transition-colors focus:outline-none focus-visible:underline"
                    >
                      {book.title}
                    </button>
                  </h3>

                  <div className="text-xs text-red-800 font-medium">{book.author}</div>

                  <p className="text-xs text-red-900/80 line-clamp-3 leading-relaxed">
                    {book.synopsis}
                  </p>

                  <div className="pt-2 border-t border-red-100 text-[11px] font-mono text-red-600">
                    ISBN: {book.isbn}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-5 pt-3 border-t border-red-100 mt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => openBookReader(book)}
                  className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-medium text-xs rounded transition-colors flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{book.fullReadingAvailable ? 'Leitura Completa Online' : 'Folhear Excerto Online'}</span>
                </button>

                {book.downloadAllowed ? (
                  <button
                    type="button"
                    onClick={() => handleDownloadBook(book)}
                    className="w-full py-1.5 text-xs text-red-700 hover:text-red-950 bg-red-50 hover:bg-red-100 border border-red-200 rounded transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3 h-3 text-red-600" />
                    <span>Descarregar PDF Autorizado</span>
                  </button>
                ) : (
                  <div className="text-center text-[10px] text-red-700/80 italic py-1">
                    Direitos protegidos (Apenas consulta de excerto)
                  </div>
                )}

                <div className="pt-2 border-t border-red-50 flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-red-500">Partilhar:</span>
                  <ShareButtons
                    compact
                    url={buildShareUrl('biblioteca', book.id)}
                    title={`${book.title} — ${book.author}`}
                    description={book.synopsis}
                  />
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {filteredBooks.length === 0 && (
          <div className="p-12 text-center bg-white rounded-xl border border-dashed border-red-300 space-y-2">
            <p className="text-sm font-semibold text-red-900">Nenhum livro ou obra encontrada com esses critérios.</p>
            <p className="text-xs text-red-700">Experimente ajustar o termo de pesquisa ou alterar o filtro de categoria.</p>
          </div>
        )}
      </div>

      {/* Interactive Book Reader Modal */}
      <AnimatePresence>
        {readingBook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeBookReader}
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
              {/* Modal Topbar */}
              <div className="bg-red-700 text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-red-800">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-red-100">
                    Leitor de Obras Editoriais · G-EL Records
                  </div>
                  <h4 className="text-sm sm:text-base font-bold truncate font-editorial">
                    {readingBook.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  {readingBook.downloadAllowed && (
                    <button
                      type="button"
                      onClick={() => handleDownloadBook(readingBook)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-50 text-red-700 font-bold text-xs rounded transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Descarregar PDF</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeBookReader}
                    className="p-1.5 text-red-100 hover:text-white rounded"
                    aria-label="Fechar leitor da obra"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Reading Book Page */}
              <div className="p-4 sm:p-10 overflow-y-auto bg-red-50/40 flex-1 space-y-6">
                <div className="max-w-2xl mx-auto bg-white p-6 sm:p-12 rounded border border-red-200 shadow-sm space-y-6 min-h-[380px]">
                  {/* Book Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-red-700 font-mono border-b border-red-100 pb-4">
                    <div>
                      <span>{readingBook.author}</span> · <span>{readingBook.year}</span>
                    </div>
                    <div>ISBN: {readingBook.isbn}</div>
                  </div>

                  {/* Sample Pages Display */}
                  {readingBook.samplePages && readingBook.samplePages.length > 0 ? (
                    <motion.div
                      key={currentSampleIndex}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-6"
                    >
                      <h5 className="text-xl font-bold font-editorial text-red-950">
                        {readingBook.samplePages[currentSampleIndex].title}
                      </h5>
                      <p className="font-editorial text-base sm:text-lg text-red-950/90 leading-relaxed whitespace-pre-line">
                        {readingBook.samplePages[currentSampleIndex].content}
                      </p>
                    </motion.div>
                  ) : (
                    <div className="space-y-4">
                      <h5 className="text-lg font-bold font-editorial text-red-950">Sinopse da Obra</h5>
                      <p className="font-editorial text-base text-red-950/90 leading-relaxed">
                        {readingBook.synopsis}
                      </p>
                    </div>
                  )}
                </div>

                {/* Sample Page Navigator */}
                {readingBook.samplePages && readingBook.samplePages.length > 1 && (
                  <div className="max-w-2xl mx-auto flex items-center justify-between">
                    <button
                      type="button"
                      disabled={currentSampleIndex === 0}
                      onClick={() => setCurrentSampleIndex((prev) => Math.max(0, prev - 1))}
                      className="flex items-center gap-1 text-xs font-semibold px-4 py-2 bg-white border border-red-200 rounded text-red-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-red-50"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Capítulo / Trecho Anterior</span>
                    </button>

                    <div className="text-xs font-mono text-red-700">
                      Excerto {currentSampleIndex + 1} de {readingBook.samplePages.length}
                    </div>

                    <button
                      type="button"
                      disabled={currentSampleIndex === readingBook.samplePages.length - 1}
                      onClick={() =>
                        setCurrentSampleIndex((prev) =>
                          Math.min(readingBook.samplePages.length - 1, prev + 1)
                        )
                      }
                      className="flex items-center gap-1 text-xs font-semibold px-4 py-2 bg-white border border-red-200 rounded text-red-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-red-50"
                    >
                      <span>Próximo Capítulo / Trecho</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Modal Rights & Share Footer */}
              <div className="px-6 py-3.5 bg-white border-t border-red-100 text-xs text-red-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <ShareButtons
                    url={buildShareUrl('biblioteca', readingBook.id)}
                    title={`${readingBook.title} — ${readingBook.author}`}
                    description={readingBook.synopsis}
                  />
                  <span className="font-mono text-[11px] text-red-600 shrink-0">ID: {readingBook.id}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-red-700 pt-2 border-t border-red-50">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{readingBook.rightsNotice}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

