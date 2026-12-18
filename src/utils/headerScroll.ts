export interface HeaderScrollState {
  isHidden: boolean;
  lastScrollY: number;
}

export interface HeaderScrollOptions {
  hideThreshold?: number;
  deltaThreshold?: number;
  forceVisible?: boolean;
}

export function computeNextHeaderScrollState(
  prev: HeaderScrollState,
  currentScrollY: number,
  options: HeaderScrollOptions = {}
): HeaderScrollState {
  const {
    hideThreshold = 80,
    deltaThreshold = 8,
    forceVisible = false,
  } = options;

  const clampedY = Math.max(0, currentScrollY);

  if (forceVisible || clampedY <= hideThreshold) {
    return {
      isHidden: false,
      lastScrollY: clampedY,
    };
  }

  const delta = clampedY - prev.lastScrollY;

  if (Math.abs(delta) < deltaThreshold) {
    return prev;
  }

  return {
    isHidden: delta > 0,
    lastScrollY: clampedY,
  };
}
