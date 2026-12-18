import { extractYouTubeVideoId, normalizeVideoEmbedUrl } from './mediaUpload';

const LEGACY_SHOWCASE_VIDEO_MAP: Record<string, string> = {
  m1: '/videos/spot-raizes.mp4',
  m2: '/videos/doc-alfarrabio.mp4',
  m3: '/videos/institucional-gel.mp4',
  m4: '/videos/entrevista-dialogos.mp4',
};

export function resolvePlayableVideoUrl(item: { id: string; videoUrl: string }): string {
  const trimmed = (item.videoUrl || '').trim();
  const mappedLocal = LEGACY_SHOWCASE_VIDEO_MAP[item.id];
  if (mappedLocal && (!trimmed || trimmed.includes('dQw4w9WgXcQ'))) {
    return mappedLocal;
  }
  return normalizeVideoEmbedUrl(trimmed);
}

export function shouldAutoplayVideoCard(params: {
  isIntersecting: boolean;
  hasActiveModal: boolean;
  autoplayEnabled: boolean;
}): boolean {
  return params.autoplayEnabled && params.isIntersecting && !params.hasActiveModal;
}

export function buildAutoplayEmbedUrl(
  rawUrl: string,
  autoplay: boolean,
  mute: boolean = true
): string {
  const normalized = normalizeVideoEmbedUrl(rawUrl);
  if (!normalized) return '';

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const ytId = extractYouTubeVideoId(normalized);
      if (autoplay) {
        parsed.searchParams.set('autoplay', '1');
        parsed.searchParams.set('mute', mute ? '1' : '0');
        parsed.searchParams.set('playsinline', '1');
        parsed.searchParams.set('loop', '1');
        if (ytId) {
          parsed.searchParams.set('playlist', ytId);
        }
        parsed.searchParams.set('rel', '0');
      } else {
        parsed.searchParams.delete('autoplay');
        parsed.searchParams.delete('mute');
      }
      return parsed.toString();
    }

    if (host.includes('vimeo.com')) {
      if (autoplay) {
        parsed.searchParams.set('autoplay', '1');
        parsed.searchParams.set('muted', mute ? '1' : '0');
        parsed.searchParams.set('playsinline', '1');
        parsed.searchParams.set('loop', '1');
      } else {
        parsed.searchParams.delete('autoplay');
        parsed.searchParams.delete('muted');
      }
      return parsed.toString();
    }

    return normalized;
  } catch {
    return normalized;
  }
}
