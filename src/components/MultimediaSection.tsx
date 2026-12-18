import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp, buildShareUrl } from '../context/AppContext';
import { MediaCategory, MultimediaItem } from '../types';
import { ShareButtons } from './ShareButtons';
import { 
  Play, 
  X, 
  Clock, 
  Volume2, 
  VolumeX,
  Maximize2,
  Pause,
  AlertCircle
} from 'lucide-react';
import { getFirestoreMediaBlob, getMediaBlob } from '../utils/mediaStorage';
import { classifyVideoSource } from '../utils/mediaUpload';
import {
  buildAutoplayEmbedUrl,
  resolvePlayableVideoUrl,
  shouldAutoplayVideoCard,
} from '../utils/videoAutoplay';

interface AutoplayVideoCardProps {
  item: MultimediaItem;
  categoryLabel: string;
  hasActiveModal: boolean;
  autoplayEnabled: boolean;
  onOpen: (item: MultimediaItem) => void;
}

const AutoplayVideoCard: React.FC<AutoplayVideoCardProps> = ({
  item,
  categoryLabel,
  hasActiveModal,
  autoplayEnabled,
  onOpen,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isIntersecting, setIsIntersecting] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [cardVideoUrl, setCardVideoUrl] = useState<string | null>(null);
  const [isPlayingInline, setIsPlayingInline] = useState<boolean>(false);
  const [videoFailed, setVideoFailed] = useState<boolean>(false);

  const effectiveVideoUrl = resolvePlayableVideoUrl(item);
  const sourceKind = classifyVideoSource(effectiveVideoUrl);
  const isBlobOrNative = sourceKind === 'native' || sourceKind === 'idb' || sourceKind === 'fs';

  const shouldPlay = shouldAutoplayVideoCard({
    isIntersecting,
    hasActiveModal,
    autoplayEnabled,
  });

  // Observe card visibility as the user scrolls
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsIntersecting(entry.isIntersecting && entry.intersectionRatio >= 0.35);
        }
      },
      { threshold: [0.15, 0.35, 0.65] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Resolve native, IndexedDB, or Cloud Firestore video source
  useEffect(() => {
    let revokedUrl: string | null = null;
    let cancelled = false;
    setVideoFailed(false);

    if (sourceKind === 'fs') {
      setCardVideoUrl(null);
      getFirestoreMediaBlob(effectiveVideoUrl)
        .then((blob) => {
          if (cancelled) return;
          if (!blob) {
            setVideoFailed(true);
            return;
          }
          const objectUrl = URL.createObjectURL(blob);
          revokedUrl = objectUrl;
          setCardVideoUrl(objectUrl);
        })
        .catch(() => {
          if (!cancelled) setVideoFailed(true);
        });
    } else if (sourceKind === 'idb') {
      setCardVideoUrl(null);
      getMediaBlob(effectiveVideoUrl)
        .then((blob) => {
          if (cancelled) return;
          if (!blob) {
            setVideoFailed(true);
            return;
          }
          const objectUrl = URL.createObjectURL(blob);
          revokedUrl = objectUrl;
          setCardVideoUrl(objectUrl);
        })
        .catch(() => {
          if (!cancelled) setVideoFailed(true);
        });
    } else if (sourceKind === 'native') {
      setCardVideoUrl(effectiveVideoUrl);
    } else {
      setCardVideoUrl(null);
    }

    return () => {
      cancelled = true;
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [effectiveVideoUrl, sourceKind]);

  // Synchronize native <video> playback with scroll visibility
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || videoFailed || !isBlobOrNative) {
      setIsPlayingInline(shouldPlay && !videoFailed && sourceKind === 'embed');
      return;
    }

    videoEl.defaultMuted = true;
    videoEl.muted = isMuted;
    videoEl.playsInline = true;

    if (shouldPlay && cardVideoUrl) {
      const attemptPlay = () => {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => setIsPlayingInline(true))
            .catch(() => {
              // Retry muted if unmuted autoplay was blocked by the browser
              if (!videoEl.muted) {
                videoEl.muted = true;
                setIsMuted(true);
                videoEl.play().then(() => setIsPlayingInline(true)).catch(() => setIsPlayingInline(false));
              } else {
                setIsPlayingInline(false);
              }
            });
        } else {
          setIsPlayingInline(true);
        }
      };

      if (videoEl.readyState >= 2) {
        attemptPlay();
      } else {
        const handleCanPlay = () => {
          attemptPlay();
        };
        videoEl.addEventListener('canplay', handleCanPlay, { once: true });
        attemptPlay();
        return () => {
          videoEl.removeEventListener('canplay', handleCanPlay);
        };
      }
    } else {
      videoEl.pause();
      setIsPlayingInline(false);
    }
  }, [shouldPlay, cardVideoUrl, isMuted, isBlobOrNative, sourceKind, videoFailed]);

  const embedAutoplayUrl =
    sourceKind === 'embed' && shouldPlay && !videoFailed
      ? buildAutoplayEmbedUrl(effectiveVideoUrl, true, true)
      : null;

  const badgeLabel = videoFailed
    ? 'INDISPONÍVEL'
    : shouldPlay
      ? 'A REPRODUZIR'
      : 'PRONTO';

  return (
    <article
      ref={cardRef}
      data-testid={`multimedia-card-${item.id}`}
      data-autoplaying={shouldPlay && !videoFailed ? 'true' : 'false'}
      data-video-failed={videoFailed ? 'true' : 'false'}
      onClick={() => onOpen(item)}
      className="group bg-white rounded-lg border border-red-200 overflow-hidden hover:border-red-600 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Video Viewport / Autoplay Preview Frame */}
        <div className="relative aspect-[16/9] bg-neutral-950 overflow-hidden border-b border-red-100">
          {isBlobOrNative && cardVideoUrl && !videoFailed ? (
            <video
              ref={videoRef}
              src={cardVideoUrl}
              poster={item.thumbnail}
              muted={isMuted}
              playsInline
              loop
              preload={shouldPlay ? 'auto' : 'metadata'}
              onError={() => {
                setVideoFailed(true);
                setIsPlayingInline(false);
              }}
              className="w-full h-full object-cover"
            />
          ) : embedAutoplayUrl ? (
            <>
              <img
                src={item.thumbnail}
                alt={item.title}
                className="w-full h-full object-cover opacity-80"
                referrerPolicy="no-referrer"
              />
              <iframe
                src={embedAutoplayUrl}
                title={`Prévia automática: ${item.title}`}
                className="absolute inset-0 w-full h-full border-0 pointer-events-none"
                allow="autoplay; encrypted-media; picture-in-picture"
                loading="lazy"
              />
            </>
          ) : (
            <img
              src={item.thumbnail}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-95"
              referrerPolicy="no-referrer"
            />
          )}

          {!shouldPlay && !videoFailed && (
            <div className="absolute inset-0 bg-black/25 group-hover:bg-black/15 transition-colors flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </div>
            </div>
          )}

          {videoFailed && (
            <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
              <div className="px-3 py-1.5 rounded-md bg-white border border-red-200 text-red-700 text-xs font-mono flex items-center gap-1.5 shadow">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>Vídeo indisponível</span>
              </div>
            </div>
          )}

          {/* Autoplay Status Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-white/95 text-red-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-red-200 shadow-xs">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                videoFailed
                  ? 'bg-red-400'
                  : shouldPlay || isPlayingInline
                    ? 'bg-red-600 animate-pulse'
                    : 'bg-red-300'
              }`}
            />
            <span>{badgeLabel}</span>
          </div>

          {/* Native Mute/Unmute Toggle */}
          {isBlobOrNative && cardVideoUrl && !videoFailed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted((prev) => !prev);
              }}
              aria-label={isMuted ? `Activar som de ${item.title}` : `Silenciar som de ${item.title}`}
              className="absolute top-3 right-3 p-1.5 rounded bg-white/95 text-red-700 border border-red-200 hover:bg-red-600 hover:text-white transition-colors shadow-xs"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Duration */}
          <div className="absolute bottom-3 right-3 bg-white/95 text-red-800 font-mono text-[11px] font-semibold px-2 py-0.5 rounded border border-red-200 flex items-center gap-1 shadow-xs">
            <Clock className="w-3 h-3 text-red-600" />
            <span>{item.duration}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs text-red-700/80 font-mono">
            <span className="text-red-600 font-semibold">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{item.releaseYear}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[120px]">{item.client}</span>
          </div>

          <h3 className="text-lg font-bold text-red-950 group-hover:text-red-600 transition-colors leading-snug">
            {item.title}
          </h3>

          <p className="text-xs text-red-900/80 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      <div className="px-6 pb-5 pt-3 border-t border-red-100 flex items-center justify-between gap-2 text-xs text-red-700">
        <ShareButtons
          variant="light"
          compact
          url={buildShareUrl('multimedia', item.id)}
          title={item.title}
          description={item.description}
        />
        <span className="text-red-600 font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 whitespace-nowrap">
          Abrir Player <Play className="w-3 h-3 fill-current" />
        </span>
      </div>
    </article>
  );
};

export const MultimediaSection: React.FC = () => {
  const { multimedia, activeSection, selectedItemId, navigateTo, setActiveSection } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('todos');
  const [activeVideo, setActiveVideo] = useState<MultimediaItem | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [autoplayOnScroll, setAutoplayOnScroll] = useState<boolean>(true);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState<string | null>(null);
  const [videoLoadError, setVideoLoadError] = useState<boolean>(false);

  useEffect(() => {
    if (selectedItemId) {
      const found = multimedia.find(m => m.id === selectedItemId) || null;
      if (found) {
        setActiveVideo(found);
        setIsPlaying(true);
      } else {
        setActiveVideo(null);
      }
    } else {
      setActiveVideo(null);
    }
  }, [selectedItemId, multimedia]);

  useEffect(() => {
    let revokedUrl: string | null = null;
    let cancelled = false;
    setVideoLoadError(false);

    if (!activeVideo) {
      setResolvedVideoUrl(null);
      return;
    }

    const effectiveUrl = resolvePlayableVideoUrl(activeVideo);
    const kind = classifyVideoSource(effectiveUrl);

    if (kind === 'fs') {
      setResolvedVideoUrl(null);
      getFirestoreMediaBlob(effectiveUrl)
        .then((blob) => {
          if (cancelled) return;
          if (!blob) {
            setVideoLoadError(true);
            return;
          }
          const objectUrl = URL.createObjectURL(blob);
          revokedUrl = objectUrl;
          setResolvedVideoUrl(objectUrl);
        })
        .catch(() => {
          if (!cancelled) setVideoLoadError(true);
        });
    } else if (kind === 'idb') {
      setResolvedVideoUrl(null);
      getMediaBlob(effectiveUrl)
        .then((blob) => {
          if (cancelled) return;
          if (!blob) {
            setVideoLoadError(true);
            return;
          }
          const objectUrl = URL.createObjectURL(blob);
          revokedUrl = objectUrl;
          setResolvedVideoUrl(objectUrl);
        })
        .catch(() => {
          if (!cancelled) setVideoLoadError(true);
        });
    } else if (kind === 'native') {
      setResolvedVideoUrl(effectiveUrl);
    } else if (kind === 'embed') {
      setResolvedVideoUrl(buildAutoplayEmbedUrl(effectiveUrl, true, false));
    } else {
      setResolvedVideoUrl(null);
      setVideoLoadError(true);
    }

    return () => {
      cancelled = true;
      if (revokedUrl) {
        URL.revokeObjectURL(revokedUrl);
      }
    };
  }, [activeVideo]);

  useEffect(() => {
    if (!activeVideo) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveVideo(null);
        navigateTo(activeSection, null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeVideo, activeSection, navigateTo]);

  const openVideo = (item: MultimediaItem) => {
    setActiveVideo(item);
    setIsPlaying(true);
    navigateTo(activeSection, item.id);
  };

  const closeVideo = () => {
    setActiveVideo(null);
    navigateTo(activeSection, null);
  };

  const categories = [
    { id: 'todos', label: 'Todas as Produções' },
    { id: 'spot', label: 'Spots Publicitários' },
    { id: 'institucional', label: 'Vídeos Institucionais' },
    { id: 'documentario', label: 'Documentários' },
    { id: 'entrevista', label: 'Entrevistas & Diálogos' },
  ];

  const filtered =
    activeCategory === 'todos'
      ? multimedia
      : multimedia.filter((item) => item.category === activeCategory);

  const getCategoryLabel = (cat: MediaCategory): string => {
    switch (cat) {
      case 'spot':
        return 'Spot Publicitário TV/Web';
      case 'institucional':
        return 'Filme Institucional';
      case 'documentario':
        return 'Documentário';
      case 'entrevista':
        return 'Entrevista de Fundo';
      case 'cultural':
        return 'Cobertura Cultural';
      default:
        return 'Vídeo';
    }
  };

  return (
    <section className="py-16 lg:py-20 bg-red-50 text-red-950 border-b border-red-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="max-w-3xl space-y-3">
            <div className="text-xs uppercase tracking-widest text-red-600 font-mono font-semibold">
              Capítulo 05 · Cinema, TV &amp; Produção Audiovisual
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-red-950">
              Multimédia: narrativas audiovisuais com alma.
            </h2>
            <p className="text-base text-red-900/80">
              Spots comerciais de alta definição, documentários culturais e entrevistas intimistas realizados com equipamento cinematográfico profissional.
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setActiveSection('contactos');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap self-start md:self-auto shadow-sm"
          >
            Produzir Spot Publicitário
          </motion.button>
        </motion.div>

        {/* Filter Tabs & Autoplay Control */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white rounded-xl max-w-fit border border-red-200 shadow-2xs">
            {categories.map((c) => {
              const isActive = activeCategory === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCategory(c.id)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap z-0 ${
                    isActive ? 'text-white font-bold' : 'text-red-800 hover:text-red-600'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="media-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-red-600 rounded-lg -z-10 shadow-xs"
                    />
                  )}
                  {c.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setAutoplayOnScroll((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono border transition-colors self-start sm:self-auto whitespace-nowrap ${
              autoplayOnScroll
                ? 'bg-red-600 text-white border-red-600 font-bold shadow-xs'
                : 'bg-white text-red-800 border-red-200 hover:border-red-400'
            }`}
          >
            {autoplayOnScroll ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            <span>Auto-reprodução ao rolar: {autoplayOnScroll ? 'Activa' : 'Pausada'}</span>
          </button>
        </div>

        {/* Adaptive Video Grid (Eliminates 4-item orphan gap on desktop) */}
        <div
          className={`grid gap-8 ${
            filtered.length === 2 || filtered.length === 4
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {filtered.map((item) => (
            <AutoplayVideoCard
              key={item.id}
              item={item}
              categoryLabel={getCategoryLabel(item.category)}
              hasActiveModal={activeVideo !== null}
              autoplayEnabled={autoplayOnScroll}
              onOpen={openVideo}
            />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="p-12 text-center bg-white rounded-xl border border-dashed border-red-300">
            <p className="text-sm font-medium text-red-900">Nenhuma produção encontrada nesta categoria.</p>
          </div>
        )}
      </div>

      {/* Interactive Video Player Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeVideo}
            className="fixed inset-0 z-50 bg-red-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-red-200 rounded-xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 bg-white border-b border-red-100 flex items-center justify-between shrink-0">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-red-600 font-semibold">
                    {getCategoryLabel(activeVideo.category)} · G-EL Studios
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-red-950 truncate max-w-lg">
                    {activeVideo.title}
                  </h4>
                </div>

                <button
                  type="button"
                  onClick={closeVideo}
                  className="p-1.5 rounded-full text-red-700 hover:text-white hover:bg-red-600 transition-colors shrink-0"
                  aria-label="Fechar player de vídeo"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video Viewport */}
              <div className="relative aspect-[16/9] w-full bg-black overflow-hidden shrink-0 flex items-center justify-center group">
                {(() => {
                  const effectiveUrl = resolvePlayableVideoUrl(activeVideo);
                  const sourceKind = classifyVideoSource(effectiveUrl);
                  const isNativeKind = sourceKind === 'fs' || sourceKind === 'idb' || sourceKind === 'native';

                  if (videoLoadError) {
                    return (
                      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                        <img
                          src={activeVideo.thumbnail}
                          alt={activeVideo.title}
                          className="absolute inset-0 w-full h-full object-cover opacity-35"
                          referrerPolicy="no-referrer"
                        />
                        <div className="relative z-10 w-full h-full bg-black/70 flex flex-col items-center justify-center text-center p-6 space-y-2">
                          <AlertCircle className="w-8 h-8 text-red-400" />
                          <p className="text-sm font-bold text-white">
                            Este vídeo não se encontra disponível de momento.
                          </p>
                          <p className="text-xs text-red-100 max-w-md">
                            O ficheiro de origem não pôde ser carregado. Tente novamente mais tarde ou seleccione outra produção multimédia.
                          </p>
                        </div>
                      </div>
                    );
                  }

                  if (isNativeKind && resolvedVideoUrl) {
                    return (
                      <video
                        key={resolvedVideoUrl}
                        src={resolvedVideoUrl}
                        poster={activeVideo.thumbnail}
                        controls
                        autoPlay
                        playsInline
                        onError={() => setVideoLoadError(true)}
                        className="w-full h-full object-contain bg-black"
                      />
                    );
                  }

                  if ((sourceKind === 'fs' || sourceKind === 'idb') && !resolvedVideoUrl) {
                    return (
                      <div className="text-xs font-mono text-white">
                        A carregar vídeo da nuvem...
                      </div>
                    );
                  }

                  if (sourceKind === 'embed' && isPlaying && resolvedVideoUrl) {
                    return (
                      <iframe
                        src={resolvedVideoUrl}
                        title={activeVideo.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    );
                  }

                  return (
                    <>
                      <img
                        src={activeVideo.thumbnail}
                        alt={activeVideo.title}
                        className="w-full h-full object-cover opacity-80"
                        referrerPolicy="no-referrer"
                      />

                      {/* Playback Overlay */}
                      <div className="absolute inset-0 bg-black/45 flex flex-col justify-between p-6">
                        <div className="flex justify-between items-center text-xs text-white font-mono">
                          <span className="bg-red-600 px-2 py-1 rounded">QUALIDADE: 4K UHD MASTER</span>
                          <span className="bg-red-600 px-2 py-1 rounded">ÁUDIO: 5.1 SURROUND</span>
                        </div>

                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => setIsPlaying(true)}
                            aria-label={`Reproduzir ${activeVideo.title}`}
                            className="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center hover:scale-105 transition-transform shadow-xl"
                          >
                            <Play className="w-6 h-6 fill-current ml-1" />
                          </button>
                        </div>

                        {/* Progress bar and control strip */}
                        <div className="space-y-2">
                          <div className="w-full bg-white/30 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-red-500 h-full w-2/5 rounded-full" />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-white font-mono">
                            <span>00:00 / {activeVideo.duration}</span>
                            <div className="flex items-center gap-3">
                              <Volume2 className="w-4 h-4 text-white" />
                              <Maximize2 className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Video Details Sheet */}
              <div className="p-6 sm:p-8 space-y-4 bg-white text-red-950 border-t border-red-100">
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-red-700/80">
                  <span>
                    Cliente: <strong className="text-red-950">{activeVideo.client}</strong>
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>Lançamento: {activeVideo.releaseYear}</span>
                  <span aria-hidden="true">/</span>
                  <span>Duração: {activeVideo.duration}</span>
                </div>

                <p className="text-sm leading-relaxed text-red-900">
                  {activeVideo.description}
                </p>

                {activeVideo.directorsNote && (
                  <div className="p-4 bg-red-50/70 rounded border border-red-200 space-y-1">
                    <div className="text-[11px] font-mono uppercase text-red-600 font-semibold">
                      Nota do Realizador:
                    </div>
                    <p className="text-xs italic text-red-950 font-editorial">
                      "{activeVideo.directorsNote}"
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <ShareButtons
                    variant="light"
                    url={buildShareUrl('multimedia', activeVideo.id)}
                    title={activeVideo.title}
                    description={activeVideo.description}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVideo(null);
                      setActiveSection('contactos');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded transition-colors whitespace-nowrap self-start sm:self-auto"
                  >
                    Solicitar Produção Semelhante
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

