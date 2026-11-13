export const INTRO_DURATION_MS = 3000;
export const INTRO_PRELOAD_LIMIT_MS = 250;
export function introAudioPosition(elapsedMs: number) {
  return Math.max(0, Math.min(elapsedMs, INTRO_DURATION_MS)) / 1000;
}
