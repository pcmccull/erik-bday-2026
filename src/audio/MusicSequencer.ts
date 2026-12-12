import type { TrackId } from '../data/levelsData';

interface TrackSpec {
  bpm: number;
  riff: number[]; // MIDI notes (0 = rest)
  bass: number[];
  lead: number[];
}

const TRACKS: Record<TrackId, TrackSpec> = {
  title: {
    bpm: 138,
    riff: [40, 0, 40, 40, 43, 0, 40, 42, 40, 0, 40, 40, 47, 45, 43, 42],
    bass: [28, 28, 28, 28, 31, 31, 28, 30, 28, 28, 28, 28, 35, 33, 31, 30],
    lead: [64, 0, 67, 0, 71, 69, 67, 64, 67, 0, 71, 72, 71, 69, 67, 66],
  },
  level_1: {
    bpm: 166,
    riff: [40, 40, 41, 40, 40, 43, 40, 40, 45, 43, 41, 40, 40, 47, 45, 43],
    bass: [28, 28, 29, 28, 28, 31, 28, 28, 33, 31, 29, 28, 28, 35, 33, 31],
    lead: [64, 65, 64, 0, 67, 65, 64, 0, 69, 67, 65, 64, 71, 69, 67, 65],
  },
  level_2: {
    bpm: 146,
    riff: [45, 0, 45, 48, 45, 0, 50, 48, 45, 0, 45, 47, 48, 47, 45, 43],
    bass: [33, 33, 33, 36, 33, 33, 38, 36, 33, 33, 33, 35, 36, 35, 33, 31],
    lead: [69, 0, 72, 74, 72, 69, 0, 67, 69, 72, 76, 74, 72, 71, 69, 67],
  },
  level_3: {
    bpm: 176,
    riff: [42, 42, 45, 42, 43, 42, 47, 42, 48, 47, 45, 42, 44, 43, 42, 40],
    bass: [30, 30, 33, 30, 31, 30, 35, 30, 36, 35, 33, 30, 32, 31, 30, 28],
    lead: [66, 69, 73, 66, 67, 71, 74, 67, 72, 71, 69, 66, 68, 67, 66, 64],
  },
  level_4: {
    bpm: 134,
    riff: [38, 38, 0, 38, 41, 38, 44, 43, 38, 38, 0, 38, 45, 43, 41, 40],
    bass: [26, 26, 0, 26, 29, 26, 32, 31, 26, 26, 0, 26, 33, 31, 29, 28],
    lead: [62, 0, 65, 69, 68, 65, 62, 0, 62, 65, 69, 74, 72, 69, 68, 65],
  },
  level_5: {
    bpm: 186,
    riff: [40, 40, 47, 40, 48, 40, 47, 45, 40, 40, 43, 45, 47, 48, 50, 47],
    bass: [28, 28, 35, 28, 36, 28, 35, 33, 28, 28, 31, 33, 35, 36, 38, 35],
    lead: [64, 67, 71, 76, 75, 71, 67, 64, 67, 71, 74, 79, 78, 76, 74, 71],
  },
  final_victory: {
    bpm: 152,
    riff: [40, 47, 52, 47, 43, 50, 55, 50, 45, 52, 57, 52, 47, 54, 59, 54],
    bass: [28, 28, 28, 28, 31, 31, 31, 31, 33, 33, 33, 33, 35, 35, 35, 35],
    lead: [76, 79, 83, 79, 74, 79, 83, 79, 72, 76, 81, 76, 74, 78, 83, 88],
  },
};

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class MusicSequencer {
  private ctx: AudioContext;
  private output: AudioNode;
  private distortionCurve: Float32Array<ArrayBuffer>;
  private timerId: number | null = null;
  private stepIndex = 0;
  private barIndex = 0;
  private activeTrack: TrackId | null = null;

  constructor(ctx: AudioContext, output: AudioNode) {
    this.ctx = ctx;
    this.output = output;
    this.distortionCurve = this.makeDistortionCurve(85);
  }

  public isPlaying(): boolean {
    return this.timerId !== null;
  }

  public playTrack(track: TrackId): void {
    this.stop();
    this.activeTrack = track;
    this.stepIndex = 0;
    this.barIndex = 0;
    const spec = TRACKS[track];
    const stepMs = (60 / spec.bpm / 4) * 1000;

    this.tick();
    this.timerId = window.setInterval(() => this.tick(), stepMs);
  }

  public stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.activeTrack = null;
  }

  private tick(): void {
    if (!this.activeTrack || this.ctx.state !== 'running') return;
    const spec = TRACKS[this.activeTrack];
    const idx = this.stepIndex % 16;
    const now = this.ctx.currentTime + 0.01;
    const stepSec = 60 / spec.bpm / 4;

    // Double bass kick on 16ths or 8ths
    if (idx % 2 === 0 || (this.activeTrack === 'level_5' && idx % 4 !== 3)) {
      this.triggerKick(now);
    }
    // Snare on beats 2 & 4
    if (idx === 4 || idx === 12) {
      this.triggerSnare(now);
    }
    // Hi-hat on 8ths
    if (idx % 2 === 0) {
      this.triggerHat(now);
    }

    // Distorted rhythm guitar power chord
    const riffNote = spec.riff[idx];
    if (riffNote > 0) {
      this.triggerGuitar(now, midiToHz(riffNote), stepSec * 0.9, 0.14);
      this.triggerGuitar(now, midiToHz(riffNote + 7), stepSec * 0.9, 0.09);
    }

    // Heavy bass
    const bassNote = spec.bass[idx];
    if (bassNote > 0) {
      this.triggerBass(now, midiToHz(bassNote), stepSec * 0.95);
    }

    // Lead guitar every 2nd bar
    if (this.barIndex % 2 === 1 || this.activeTrack === 'final_victory') {
      const leadNote = spec.lead[idx];
      if (leadNote > 0) {
        this.triggerGuitar(now, midiToHz(leadNote), stepSec * 1.15, 0.08);
      }
    }

    this.stepIndex += 1;
    if (this.stepIndex % 16 === 0) {
      this.barIndex += 1;
    }
  }

  private triggerGuitar(time: number, freq: number, dur: number, vol: number): void {
    const osc = this.ctx.createOscillator();
    const shaper = this.ctx.createWaveShaper();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    shaper.curve = this.distortionCurve;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(shaper);
    shaper.connect(filter);
    filter.connect(gain);
    gain.connect(this.output);

    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private triggerBass(time: number, freq: number, dur: number): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(this.output);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private triggerKick(time: number): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.08);
    gain.gain.setValueAtTime(0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(gain);
    gain.connect(this.output);
    osc.start(time);
    osc.stop(time + 0.11);
  }

  private triggerSnare(time: number): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(210, time);
    osc.frequency.exponentialRampToValueAtTime(95, time + 0.07);
    gain.gain.setValueAtTime(0.14, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
    osc.connect(gain);
    gain.connect(this.output);
    osc.start(time);
    osc.stop(time + 0.1);
  }

  private triggerHat(time: number): void {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(6200, time);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5000, time);
    gain.gain.setValueAtTime(0.04, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.output);
    osc.start(time);
    osc.stop(time + 0.04);
  }

  private makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const n = 256;
    const curve = new Float32Array(new ArrayBuffer(n * 4));
    const deg = Math.PI / 180;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }
}
