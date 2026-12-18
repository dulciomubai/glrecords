import { Publication } from '../types';

const PT_MONTHS: Record<string, number> = {
  janeiro: 0,
  jan: 0,
  fevereiro: 1,
  fev: 1,
  marco: 2,
  mar: 2,
  abril: 3,
  abr: 3,
  maio: 4,
  mai: 4,
  junho: 5,
  jun: 5,
  julho: 6,
  jul: 6,
  agosto: 7,
  ago: 7,
  setembro: 8,
  set: 8,
  outubro: 9,
  out: 9,
  novembro: 10,
  nov: 10,
  dezembro: 11,
  dez: 11,
};

function stripAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function isRelativeTodayLabel(dateStr: string | undefined): boolean {
  if (!dateStr) return false;
  const clean = stripAccents(dateStr).trim();
  return clean.startsWith('hoje') || clean.startsWith('agora') || clean.includes('recem');
}

export function extractCreatedAtMs(createdAt: unknown): number | null {
  if (!createdAt) return null;
  if (typeof createdAt === 'number' && Number.isFinite(createdAt)) {
    return createdAt;
  }
  if (createdAt instanceof Date) {
    return createdAt.getTime();
  }
  if (typeof createdAt === 'object') {
    const maybe = createdAt as { toMillis?: () => number; seconds?: number; nanoseconds?: number };
    if (typeof maybe.toMillis === 'function') {
      return maybe.toMillis();
    }
    if (typeof maybe.seconds === 'number') {
      return maybe.seconds * 1000 + Math.floor((maybe.nanoseconds || 0) / 1e6);
    }
  }
  return null;
}

export function extractIdTimestampMs(id: string): number | null {
  const match = /^pub-(\d{12,})$/.exec(id.trim());
  if (!match) return null;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatPublicationDateTime(input: Date | number): string {
  const d = typeof input === 'number' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} · ${hours}:${minutes}`;
}

function extractTimeParts(text: string): { hours: number; minutes: number } | null {
  const timeMatch = /\b(\d{1,2}):(\d{2})\b/.exec(text);
  if (!timeMatch) return null;
  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
    return { hours, minutes };
  }
  return null;
}

export function resolvePublicationDisplayDate(pub: SortablePublication): string {
  const rawDate = (pub.date || '').trim();
  if (rawDate && extractTimeParts(rawDate)) {
    return rawDate;
  }

  const tsMs = extractCreatedAtMs(pub.createdAt) ?? extractIdTimestampMs(pub.id);
  const isSeededInitial = /^pub[123]$/.test(pub.id);

  if (tsMs !== null) {
    if (!rawDate || isRelativeTodayLabel(rawDate)) {
      return formatPublicationDateTime(tsMs);
    }
    if (!isSeededInitial) {
      const d = new Date(tsMs);
      if (!Number.isNaN(d.getTime())) {
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${rawDate} · ${hh}:${mm}`;
      }
    }
  }

  return rawDate || 'Data não indicada';
}

export function parsePublicationDateMs(dateStr: string | undefined): number | null {
  if (!dateStr) return null;
  const clean = stripAccents(dateStr).trim();
  if (!clean) return null;

  // Relative labels created in earlier AdminDashboard ("Hoje (Recém-publicado)", "Agora", etc.)
  if (isRelativeTodayLabel(clean)) {
    return null;
  }

  const time = extractTimeParts(clean);
  const hh = time ? time.hours : 0;
  const mm = time ? time.minutes : 0;

  // ISO format: YYYY-MM-DD (with optional time)
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(clean);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    return Date.UTC(year, month, day, hh, mm);
  }

  // Slash/dash numeric format: DD/MM/YYYY or DD-MM-YYYY (with optional time like "18/12/2026 · 10:30")
  const numericMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:\b|$)/.exec(clean);
  if (numericMatch) {
    const day = Number(numericMatch[1]);
    const month = Number(numericMatch[2]) - 1;
    const year = Number(numericMatch[3]);
    return Date.UTC(year, month, day, hh, mm);
  }

  // Portuguese textual date: "24 Outubro 2026" or "24 de Outubro de 2026" (with optional time)
  const ptMatch = /(\d{1,2})\s+(?:de\s+)?([a-z]+)\s+(?:de\s+)?(\d{4})/.exec(clean);
  if (ptMatch) {
    const day = Number(ptMatch[1]);
    const monthKey = ptMatch[2];
    const year = Number(ptMatch[3]);
    const month = PT_MONTHS[monthKey];
    if (month !== undefined) {
      return Date.UTC(year, month, day, hh, mm);
    }
  }

  const fallback = Date.parse(dateStr);
  return Number.isFinite(fallback) ? fallback : null;
}

export type SortablePublication = Publication & {
  createdAt?: unknown;
};

export function getPublicationSortTimestamp(pub: SortablePublication): number {
  const isTodayLabel = isRelativeTodayLabel(pub.date);

  const createdAtMs = extractCreatedAtMs(pub.createdAt);
  const idTs = extractIdTimestampMs(pub.id);
  const parsedDateMs = parsePublicationDateMs(pub.date);

  if (isTodayLabel) {
    return createdAtMs ?? idTs ?? Number.MAX_SAFE_INTEGER;
  }

  if (parsedDateMs !== null) {
    return parsedDateMs;
  }

  if (createdAtMs !== null) {
    return createdAtMs;
  }

  if (idTs !== null) {
    return idTs;
  }

  return 0;
}

export function sortPublicationsNewestFirst<T extends SortablePublication>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const scoreA = getPublicationSortTimestamp(a);
    const scoreB = getPublicationSortTimestamp(b);
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }

    const createdA = extractCreatedAtMs(a.createdAt) ?? extractIdTimestampMs(a.id) ?? 0;
    const createdB = extractCreatedAtMs(b.createdAt) ?? extractIdTimestampMs(b.id) ?? 0;
    if (createdB !== createdA) {
      return createdB - createdA;
    }

    return 0;
  });
}
