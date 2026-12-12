export const TARGET_ACTIVE_RMS = 0.22;
export const MIN_GAIN = 0.15;
export const MAX_GAIN = 4.0;
export const SOFT_CLIP_THRESHOLD = 0.75;
export const SOFT_CLIP_CEILING = 0.95;

/**
 * Computes gated active-frame RMS across all channels using 10ms frames.
 * Leading/trailing silence below 10% of the peak frame RMS is ignored so
 * short impact hits are not over-boosted relative to sustained effects.
 */
export function computeActiveRms(
  channels: readonly Float32Array[],
  sampleRate: number
): number {
  if (channels.length === 0 || channels[0].length === 0) {
    return 0;
  }

  const length = channels[0].length;
  const frameSize = Math.max(1, Math.round(sampleRate * 0.01));
  const frameRmsValues: number[] = [];
  let peakFrameRms = 0;

  for (let start = 0; start < length; start += frameSize) {
    const end = Math.min(length, start + frameSize);
    const sampleCount = (end - start) * channels.length;
    if (sampleCount <= 0) continue;

    let sumSq = 0;
    for (let c = 0; c < channels.length; c++) {
      const ch = channels[c];
      for (let i = start; i < end; i++) {
        const s = ch[i];
        sumSq += s * s;
      }
    }

    const frameRms = Math.sqrt(sumSq / sampleCount);
    frameRmsValues.push(frameRms);
    if (frameRms > peakFrameRms) {
      peakFrameRms = frameRms;
    }
  }

  if (peakFrameRms < 1e-6) {
    return 0;
  }

  const gate = peakFrameRms * 0.1;
  let activeSumSq = 0;
  let activeCount = 0;

  for (const rms of frameRmsValues) {
    if (rms >= gate) {
      activeSumSq += rms * rms;
      activeCount++;
    }
  }

  if (activeCount === 0) {
    return 0;
  }

  return Math.sqrt(activeSumSq / activeCount);
}

/**
 * Normalizes channel buffers in-place to a consistent target active RMS
 * with smooth tanh soft-limiting above SOFT_CLIP_THRESHOLD.
 */
export function normalizeChannels(
  channels: readonly Float32Array[],
  sampleRate: number,
  targetRms = TARGET_ACTIVE_RMS
): number {
  const activeRms = computeActiveRms(channels, sampleRate);
  if (activeRms < 1e-6) {
    return 1;
  }

  const gain = Math.max(MIN_GAIN, Math.min(MAX_GAIN, targetRms / activeRms));
  const headroom = SOFT_CLIP_CEILING - SOFT_CLIP_THRESHOLD;

  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    for (let i = 0; i < ch.length; i++) {
      let y = ch[i] * gain;
      const absY = Math.abs(y);
      if (absY > SOFT_CLIP_THRESHOLD) {
        y =
          Math.sign(y) *
          (SOFT_CLIP_THRESHOLD +
            headroom * Math.tanh((absY - SOFT_CLIP_THRESHOLD) / headroom));
      }
      ch[i] = y;
    }
  }

  return gain;
}

/**
 * Normalizes all channels of a decoded Web Audio AudioBuffer in-place.
 */
export function normalizeAudioBuffer(
  buffer: AudioBuffer,
  targetRms = TARGET_ACTIVE_RMS
): number {
  const channels: Float32Array[] = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }
  return normalizeChannels(channels, buffer.sampleRate, targetRms);
}
