const DEFAULT_POINTS = Object.freeze({
  coding: 35,
  board: 20,
  language: 15,
  course: 10,
  tutor: 5
});

function getNativeBridge() {
  if (typeof window === 'undefined') return null;
  return window.ConceptifyNative || null;
}

export function calculateActivityPoints(kind, customPoints, defaultPoints) {
  const hasCustomPoints = Number.isFinite(customPoints);
  const fallback = hasCustomPoints
    ? customPoints
    : (Number.isFinite(defaultPoints) ? defaultPoints : (DEFAULT_POINTS[kind] ?? DEFAULT_POINTS.course));

  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.activityPoints === 'function') {
      const result = Number(bridge.activityPoints(
        String(kind || 'course'),
        hasCustomPoints ? customPoints : 0,
        hasCustomPoints
      ));
      if (Number.isFinite(result)) return result;
    }
  } catch {
    // Browser/PWA mode intentionally uses the equivalent local implementation.
  }
  return fallback;
}

export function heartsAfterMistake(currentHearts) {
  const current = Number.isFinite(Number(currentHearts)) ? Number(currentHearts) : 0;
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.heartsAfterMistake === 'function') {
      const result = Number(bridge.heartsAfterMistake(current));
      if (Number.isFinite(result)) return Math.max(0, Math.trunc(result));
    }
  } catch {
    // Browser/PWA fallback below.
  }
  return Math.max(0, Math.trunc(current) - 1);
}

export function progressAfter(currentProgress, delta) {
  const current = Number.isFinite(Number(currentProgress)) ? Number(currentProgress) : 0;
  const increment = Number.isFinite(Number(delta)) ? Number(delta) : 0;
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.progressAfter === 'function') {
      const result = Number(bridge.progressAfter(current, increment));
      if (Number.isFinite(result)) return Math.min(100, Math.max(0, result));
    }
  } catch {
    // Browser/PWA fallback below.
  }
  return Math.min(100, Math.max(0, current + increment));
}

export function isChapterUnlocked(chapterIndex, nextUnlockedIndex, isComplete = false) {
  const chapter = Number(chapterIndex);
  const next = Number(nextUnlockedIndex);
  const complete = Boolean(isComplete);
  if (!Number.isInteger(chapter) || !Number.isInteger(next) || chapter < 0 || next < 0) {
    return false;
  }
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.isChapterUnlocked === 'function') {
      return Boolean(bridge.isChapterUnlocked(chapter, next, complete));
    }
  } catch {
    // Browser/PWA fallback below.
  }
  return complete || chapter === next;
}

export function nativeCoreInfo() {
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.runtimeInfo === 'function') return String(bridge.runtimeInfo());
  } catch {
    // Native diagnostics are optional in browser mode.
  }
  return 'Browser/PWA JavaScript fallback';
}
