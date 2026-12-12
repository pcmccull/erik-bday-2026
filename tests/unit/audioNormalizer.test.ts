import { describe, expect, it } from 'vitest';
import {
  computeActiveRms,
  normalizeChannels,
  SOFT_CLIP_CEILING,
  TARGET_ACTIVE_RMS,
} from '../../src/audio/AudioNormalizer';

function makeSine(sampleRate: number, seconds: number, freqHz: number, amp: number): Float32Array {
  const len = Math.round(sampleRate * seconds);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = amp * Math.sin((2 * Math.PI * freqHz * i) / sampleRate);
  }
  return out;
}

describe('AudioNormalizer', () => {
  const sampleRate = 44100;

  it('normalizes quiet and loud signals to consistent target active RMS', () => {
    const quiet = makeSine(sampleRate, 0.5, 220, 0.08);
    const loud = makeSine(sampleRate, 0.5, 220, 0.85);

    normalizeChannels([quiet], sampleRate);
    normalizeChannels([loud], sampleRate);

    const quietRms = computeActiveRms([quiet], sampleRate);
    const loudRms = computeActiveRms([loud], sampleRate);

    expect(Math.abs(quietRms - TARGET_ACTIVE_RMS)).toBeLessThan(0.015);
    expect(Math.abs(loudRms - TARGET_ACTIVE_RMS)).toBeLessThan(0.015);
    expect(Math.abs(quietRms - loudRms) / TARGET_ACTIVE_RMS).toBeLessThan(0.05);
  });

  it('does not over-boost short bursts followed by trailing silence', () => {
    const burstLen = Math.round(sampleRate * 0.1);
    const totalLen = Math.round(sampleRate * 0.5);
    const burst = new Float32Array(totalLen);
    for (let i = 0; i < burstLen; i++) {
      burst[i] = 0.15 * Math.sin((2 * Math.PI * 330 * i) / sampleRate);
    }

    const continuous = makeSine(sampleRate, 1.0, 330, 0.15);

    normalizeChannels([burst], sampleRate);
    normalizeChannels([continuous], sampleRate);

    const burstRms = computeActiveRms([burst], sampleRate);
    const contRms = computeActiveRms([continuous], sampleRate);

    expect(Math.abs(burstRms - TARGET_ACTIVE_RMS)).toBeLessThan(0.015);
    expect(Math.abs(burstRms - contRms) / TARGET_ACTIVE_RMS).toBeLessThan(0.05);
  });

  it('soft-limits high-crest-factor spikes within [-SOFT_CLIP_CEILING, SOFT_CLIP_CEILING]', () => {
    const signal = makeSine(sampleRate, 0.5, 110, 0.07);
    signal[1000] = 0.9;
    signal[1001] = -0.9;

    normalizeChannels([signal], sampleRate);

    for (let i = 0; i < signal.length; i++) {
      expect(Number.isNaN(signal[i])).toBe(false);
      expect(Math.abs(signal[i])).toBeLessThanOrEqual(SOFT_CLIP_CEILING);
    }
  });

  it('leaves silent buffers untouched and returns gain 1', () => {
    const silent = new Float32Array(4410);
    const gain = normalizeChannels([silent], sampleRate);

    expect(gain).toBe(1);
    for (let i = 0; i < silent.length; i++) {
      expect(silent[i]).toBe(0);
    }
  });
});
