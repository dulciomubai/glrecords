export const MAX_IMAGE_FILE_SIZE_MB = 15;
export const MAX_VIDEO_FILE_SIZE_MB = 25;

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'];
const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.m4v', '.ogg', '.ogv'];

export interface FileLike {
  name: string;
  type: string;
  size: number;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

function hasExtension(fileName: string, extensions: string[]): boolean {
  const lower = fileName.trim().toLowerCase();
  return extensions.some((ext) => lower.endsWith(ext));
}

export function isValidImageFile(file: FileLike): ValidationResult {
  const isImageMime = file.type.startsWith('image/');
  const isImageExt = hasExtension(file.name, IMAGE_EXTENSIONS);

  if (!isImageMime && !isImageExt) {
    return {
      valid: false,
      error: 'Formato de imagem inválido. Selecione um ficheiro JPG, PNG, WebP ou GIF.'
    };
  }

  const maxBytes = MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024;
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'O ficheiro de imagem selecionado está vazio.'
    };
  }
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `A imagem excede o limite de ${MAX_IMAGE_FILE_SIZE_MB} MB.`
    };
  }

  return { valid: true };
}

export function isValidVideoFile(file: FileLike): ValidationResult {
  const isVideoMime = file.type.startsWith('video/');
  const isVideoExt = hasExtension(file.name, VIDEO_EXTENSIONS);

  if (!isVideoMime && !isVideoExt) {
    return {
      valid: false,
      error: 'Formato de vídeo inválido. Selecione um ficheiro MP4, WebM, MOV ou OGG.'
    };
  }

  const maxBytes = MAX_VIDEO_FILE_SIZE_MB * 1024 * 1024;
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'O ficheiro de vídeo selecionado está vazio.'
    };
  }
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `O vídeo excede o limite de ${MAX_VIDEO_FILE_SIZE_MB} MB para alojamento na nuvem. Comprima o ficheiro ou utilize um link do YouTube/Vimeo/MP4.`
    };
  }

  return { valid: true };
}

export function formatVideoDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return '0:00';
  }

  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export const IDB_MEDIA_PREFIX = 'idb://';
export const FS_MEDIA_PREFIX = 'fs://';

export function isIdbMediaRef(url: string | undefined | null): boolean {
  return typeof url === 'string' && url.startsWith(IDB_MEDIA_PREFIX);
}

export function extractIdbMediaKey(url: string | undefined | null): string | null {
  if (!isIdbMediaRef(url)) return null;
  const key = (url as string).slice(IDB_MEDIA_PREFIX.length).trim();
  return key.length > 0 ? key : null;
}

export function buildIdbMediaRef(key: string): string {
  return `${IDB_MEDIA_PREFIX}${key}`;
}

export function isFsMediaRef(url: string | undefined | null): boolean {
  return typeof url === 'string' && url.startsWith(FS_MEDIA_PREFIX);
}

export function extractFsMediaKey(url: string | undefined | null): string | null {
  if (!isFsMediaRef(url)) return null;
  const key = (url as string).slice(FS_MEDIA_PREFIX.length).trim();
  return key.length > 0 ? key : null;
}

export function buildFsMediaRef(assetId: string): string {
  return `${FS_MEDIA_PREFIX}${assetId}`;
}

export type VideoSourceKind = 'idb' | 'fs' | 'native' | 'embed' | 'none';

export function classifyVideoSource(url: string | undefined | null): VideoSourceKind {
  if (!url || !url.trim()) return 'none';
  const normalized = url.trim();

  if (isFsMediaRef(normalized)) return 'fs';
  if (isIdbMediaRef(normalized)) return 'idb';

  if (
    normalized.startsWith('blob:') ||
    normalized.startsWith('data:video/') ||
    normalized.startsWith('/api/media/') ||
    normalized.startsWith('/videos/') ||
    /\.(mp4|webm|mov|m4v|ogg|ogv)(\?.*)?$/i.test(normalized)
  ) {
    return 'native';
  }

  return 'embed';
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const pathParts = parsed.pathname.split('/').filter(Boolean);

    if (host === 'youtu.be' || host.endsWith('.youtu.be')) {
      return pathParts[0] || null;
    }

    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      if (pathParts[0] === 'embed' && pathParts[1]) return pathParts[1];
      if (pathParts[0] === 'shorts' && pathParts[1]) return pathParts[1];
      if (pathParts[0] === 'live' && pathParts[1]) return pathParts[1];
      if (pathParts[0] === 'v' && pathParts[1]) return pathParts[1];
      const watchId = parsed.searchParams.get('v');
      if (watchId) return watchId;
    }
  } catch {
    return null;
  }

  return null;
}

export function normalizeVideoEmbedUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (classifyVideoSource(trimmed) !== 'embed') return trimmed;

  const ytId = extractYouTubeVideoId(trimmed);
  if (ytId) {
    return `https://www.youtube.com/embed/${ytId}`;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('vimeo.com') && !host.includes('player.vimeo.com')) {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const numericId = [...parts].reverse().find((seg) => /^\d+$/.test(seg));
      if (numericId) {
        return `https://player.vimeo.com/video/${numericId}`;
      }
    }
  } catch {
    return trimmed;
  }

  return trimmed;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
