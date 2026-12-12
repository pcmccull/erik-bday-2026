export const ALL_SFX_IDS = [
  'punch',
  'kick',
  'guitar_swing',
  'block',
  'perfect_block',
  'hurt',
  'jump',
  'metal_full',
  'special_symphony',
  'special_fury',
  'special_rust',
  'special_tornado',
  'special_holy_wars',
  'explosion',
  'laser',
  'crowd_cheer',
  'ui_click',
  'countdown_tick',
  'countdown_go',
] as const;

export type SfxId = (typeof ALL_SFX_IDS)[number];

export class SfxGenerator {
  private ctx: AudioContext;
  private output: AudioNode;

  constructor(ctx: AudioContext, output: AudioNode) {
    this.ctx = ctx;
    this.output = output;
  }

  public play(id: SfxId): void {
    if (this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    switch (id) {
      case 'punch':
        this.tone(now, 'triangle', 170, 55, 0.09, 0.35);
        break;
      case 'kick':
        this.tone(now, 'sawtooth', 220, 48, 0.13, 0.35);
        break;
      case 'guitar_swing':
        this.chord(now, [110, 165, 220], 0.24, 0.28, 'sawtooth');
        break;
      case 'block':
        this.tone(now, 'square', 520, 320, 0.08, 0.25);
        break;
      case 'perfect_block':
        this.chord(now, [660, 990, 1320], 0.22, 0.28, 'triangle');
        break;
      case 'hurt':
        this.tone(now, 'sawtooth', 190, 75, 0.16, 0.3);
        break;
      case 'jump':
        this.tone(now, 'sine', 210, 480, 0.11, 0.2);
        break;
      case 'metal_full':
        this.chord(now, [220, 330, 440, 660], 0.45, 0.25, 'sawtooth');
        break;
      case 'special_symphony':
        this.chord(now, [82.4, 123.5, 164.8, 329.6], 0.65, 0.35, 'sawtooth');
        break;
      case 'special_fury':
        this.tone(now, 'sawtooth', 140, 420, 0.35, 0.35);
        break;
      case 'special_rust':
        this.tone(now, 'square', 680, 90, 0.5, 0.3);
        break;
      case 'special_tornado':
        this.tone(now, 'sawtooth', 320, 880, 0.45, 0.28);
        break;
      case 'special_holy_wars':
        this.chord(now, [110, 165, 220, 440, 660], 0.9, 0.38, 'sawtooth');
        break;
      case 'explosion':
        this.noiseBurst(now, 0.38, 0.36);
        break;
      case 'laser':
        this.tone(now, 'sawtooth', 1100, 220, 0.28, 0.25);
        break;
      case 'crowd_cheer':
        this.noiseBurst(now, 0.9, 0.22);
        this.chord(now, [220, 277.2, 330], 0.8, 0.18, 'triangle');
        break;
      case 'ui_click':
        this.tone(now, 'square', 440, 580, 0.05, 0.16);
        break;
      case 'countdown_tick':
        this.tone(now, 'square', 330, 330, 0.09, 0.22);
        break;
      case 'countdown_go':
        this.chord(now, [220, 330, 440], 0.36, 0.3, 'sawtooth');
        break;
    }
  }

  private tone(
    time: number,
    type: OscillatorType,
    startHz: number,
    endHz: number,
    dur: number,
    vol: number
  ): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), time + dur);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(this.output);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private chord(
    time: number,
    freqs: number[],
    dur: number,
    vol: number,
    type: OscillatorType
  ): void {
    for (const f of freqs) {
      this.tone(time, type, f, f * 0.99, dur, vol / freqs.length);
    }
  }

  private noiseBurst(time: number, dur: number, vol: number): void {
    const sampleCount = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(gain);
    gain.connect(this.output);
    src.start(time);
  }
}
