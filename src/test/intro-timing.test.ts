import { describe, expect, it } from 'vitest';
import { INTRO_DURATION_MS, INTRO_PRELOAD_LIMIT_MS, introAudioPosition } from '@/components/site/intro-timing';
describe('Opening car timing', () => {
  it('runs the entrance, centre pause and exit within three seconds', () => {
    expect(INTRO_DURATION_MS).toBe(3000);
  });
  it('never extends the intro beyond four seconds while preloading', () => {
    expect(INTRO_DURATION_MS + INTRO_PRELOAD_LIMIT_MS).toBeLessThanOrEqual(4000);
  });
  it('aligns buffered sound with elapsed motion instead of restarting late', () => {
    expect(introAudioPosition(1200)).toBe(1.2);
    expect(introAudioPosition(3500)).toBe(3);
  });
});
