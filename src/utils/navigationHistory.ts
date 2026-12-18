import { SectionId } from '../types';

export interface NavEntry {
  section: SectionId;
  itemId: string | null;
}

export function isSameNavEntry(a: NavEntry, b: NavEntry): boolean {
  return a.section === b.section && a.itemId === b.itemId;
}

export function pushNavHistory(history: NavEntry[], next: NavEntry): NavEntry[] {
  if (history.length === 0) {
    return [next];
  }
  const top = history[history.length - 1];
  if (isSameNavEntry(top, next)) {
    return history;
  }
  return [...history, next].slice(-30);
}

export function canNavigateBack(history: NavEntry[], current: NavEntry): boolean {
  if (history.length > 1) return true;
  if (current.itemId !== null) return true;
  if (current.section !== 'inicio') return true;
  return false;
}

export function computeBackNavigation(
  history: NavEntry[],
  current: NavEntry
): { nextHistory: NavEntry[]; target: NavEntry } {
  if (history.length > 1) {
    const trimmed = history.slice(0, -1);
    return {
      nextHistory: trimmed,
      target: trimmed[trimmed.length - 1],
    };
  }

  if (current.itemId !== null) {
    const fallback: NavEntry = { section: current.section, itemId: null };
    return {
      nextHistory: [fallback],
      target: fallback,
    };
  }

  const homeEntry: NavEntry = { section: 'inicio', itemId: null };
  return {
    nextHistory: [homeEntry],
    target: homeEntry,
  };
}
