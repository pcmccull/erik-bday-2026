import type { TrackId } from '../data/levelsData';
import { normalizeAudioBuffer } from './AudioNormalizer';
import { ALL_SFX_IDS, SfxGenerator, type SfxId } from './SfxGenerator';

const BGM_URL = 'assets/music/Cleats_in_the_Dirt.mp3';

const ANNOUNCER_PHRASE_MAP: Record<string, string> = {
  'PREPARE TO THRASH!': 'prepare_to_thrash',
  'FIGHT!': 'fight',
  'METAL POWER!': 'metal_power',
  'TOTAL DESTRUCTION!': 'total_destruction',
  'ERIK WINS! HAPPY BIRTHDAY ERIK!': 'erik_wins',
  'HAPPY BIRTHDAY ERIK! THE WORLD IS METAL AGAIN!': 'final_victory',
  'NICE RIFF!': 'nice_riff',
  'THRASH COMBO!': 'thrash_combo',
  'THRASH COMBO': 'thrash_combo',
  'HAPPY BIRTHDAY ERIK!': 'happy_birthday_erik',
  'HAPPY BIRTHDAY ERIC!': 'happy_birthday_erik',
  'HAPPY BIRTHDAY ERIC': 'happy_birthday_erik',
  'NOT METAL ENOUGH!': 'not_metal_enough',
  'NOT METAL ENOUGH': 'not_metal_enough',
};

const ANNOUNCER_CLIP_IDS = Array.from(new Set(Object.values(ANNOUNCER_PHRASE_MAP)));

export class AudioManager {
  private static instance: AudioManager | null = null;
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private sfx: SfxGenerator | null = null;
  private sfxBuffers = new Map<SfxId, AudioBuffer>();
  private announcerBuffers = new Map<string, AudioBuffer>();
  private announcerLoadPromises = new Map<string, Promise<AudioBuffer | null>>();
  private announcerRequestSeq = 0;
  private announcerInput: AudioNode | null = null;
  private currentAnnouncerSource: AudioBufferSourceNode | null = null;
  private sfxPreloadStarted = false;
  private bgmAudio: HTMLAudioElement | null = null;
  private musicVolume = 0.7;
  private sfxVolume = 0.85;
  private unlocked = false;
  private currentTrack: TrackId | null = null;

  private constructor() {}

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  private ensureBgmElement(): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    if (!this.bgmAudio) {
      const audio = new Audio(BGM_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.musicVolume;
      this.bgmAudio = audio;
    }
    return this.bgmAudio;
  }

  private startBgmIfNeeded(): void {
    if (!this.unlocked || !this.currentTrack) return;
    const bgm = this.ensureBgmElement();
    if (bgm && bgm.paused) {
      bgm.volume = this.musicVolume;
      void bgm.play().catch(() => {
        // Ignore autoplay or headless-browser playback rejections
      });
    }
  }

  private createArenaImpulse(ctx: AudioContext): AudioBuffer {
    const duration = 0.65;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    const preDelaySamples = Math.floor(ctx.sampleRate * 0.04);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = preDelaySamples; i < length; i++) {
        const t = (i - preDelaySamples) / (length - preDelaySamples);
        const decay = Math.pow(1 - t, 2.8);
        data[i] = (Math.random() * 2 - 1) * decay;
      }
    }
    return impulse;
  }

  private setupAnnouncerChain(): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;

    try {
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 110;

      const presence = ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.value = 2800;
      presence.Q.value = 1.2;
      presence.gain.value = 4.5;

      highpass.connect(presence);

      try {
        const dryGain = ctx.createGain();
        dryGain.gain.value = 0.85;
        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.32;
        const convolver = ctx.createConvolver();
        convolver.buffer = this.createArenaImpulse(ctx);

        presence.connect(dryGain);
        dryGain.connect(this.sfxGain);

        presence.connect(convolver);
        convolver.connect(wetGain);
        wetGain.connect(this.sfxGain);
      } catch {
        presence.connect(this.sfxGain);
      }

      this.announcerInput = highpass;
    } catch {
      this.announcerInput = this.sfxGain;
    }
  }

  private preloadSfxBuffers(): void {
    if (this.sfxPreloadStarted || !this.ctx || typeof fetch === 'undefined') return;
    this.sfxPreloadStarted = true;
    const ctx = this.ctx;

    for (const id of ALL_SFX_IDS) {
      void (async () => {
        try {
          const res = await fetch(`assets/sfx/${id}.mp3`);
          if (!res.ok) return;
          const arrayBuf = await res.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
          normalizeAudioBuffer(decoded);
          this.sfxBuffers.set(id, decoded);
        } catch {
          // Silent fallback to procedural SfxGenerator
        }
      })();
    }

    for (const id of ANNOUNCER_CLIP_IDS) {
      const loadPromise = (async (): Promise<AudioBuffer | null> => {
        try {
          const res = await fetch(`assets/announcer/${id}.mp3`);
          if (!res.ok) return null;
          const arrayBuf = await res.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
          normalizeAudioBuffer(decoded, 0.28);
          this.announcerBuffers.set(id, decoded);
          return decoded;
        } catch {
          // Silent fallback to Web Speech API
          return null;
        }
      })();
      this.announcerLoadPromises.set(id, loadPromise);
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx && !this.ctx) {
      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.ctx.destination);
      this.sfx = new SfxGenerator(this.ctx, this.sfxGain);
      this.setupAnnouncerChain();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.preloadSfxBuffers();
    this.unlocked = true;
    this.startBgmIfNeeded();
  }

  public setVolumes(music: number, sfx: number): void {
    this.musicVolume = Math.max(0, Math.min(1, music));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    if (this.bgmAudio) {
      this.bgmAudio.volume = this.musicVolume;
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.03);
    }
  }

  public playMusic(track: TrackId): void {
    this.currentTrack = track;
    this.startBgmIfNeeded();
  }

  public stopMusic(): void {
    this.currentTrack = null;
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.currentTime = 0;
    }
  }

  public playSfx(id: SfxId): void {
    if (!this.unlocked || !this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const buffer = this.sfxBuffers.get(id);
    if (buffer) {
      if (this.ctx.state !== 'running') return;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(this.sfxGain);
      src.start(0);
      return;
    }

    this.sfx?.play(id);
  }

  private speakFallback(phrase: string): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utter = new SpeechSynthesisUtterance(phrase);
        utter.rate = 1.08;
        utter.pitch = 0.72;
        utter.volume = Math.min(1, this.sfxVolume);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      } catch {
        // Silent fallback if speech synthesis is blocked
      }
    }
  }

  private playAnnouncerBuffer(buffer: AudioBuffer, reqId: number): void {
    if (!this.ctx || !this.announcerInput || reqId !== this.announcerRequestSeq) return;

    const startPlayback = () => {
      if (
        reqId !== this.announcerRequestSeq ||
        !this.ctx ||
        this.ctx.state !== 'running' ||
        !this.announcerInput
      ) {
        return;
      }

      if (this.currentAnnouncerSource) {
        try {
          this.currentAnnouncerSource.stop();
        } catch {
          // Ignore if already ended
        }
        this.currentAnnouncerSource = null;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(this.announcerInput);
      src.onended = () => {
        if (this.currentAnnouncerSource === src) {
          this.currentAnnouncerSource = null;
        }
      };
      this.currentAnnouncerSource = src;
      src.start(0);
    };

    if (this.ctx.state === 'running') {
      startPlayback();
    } else if (this.ctx.state === 'suspended') {
      void this.ctx.resume().then(startPlayback).catch(() => {});
    }
  }

  public announce(phrase: string): void {
    if (!this.unlocked || this.sfxVolume <= 0.05) return;

    const reqId = ++this.announcerRequestSeq;
    const id = ANNOUNCER_PHRASE_MAP[phrase.trim().toUpperCase()];
    if (id && this.ctx && this.announcerInput) {
      const buffer = this.announcerBuffers.get(id);
      if (buffer) {
        this.playAnnouncerBuffer(buffer, reqId);
        return;
      }

      const loadPromise = this.announcerLoadPromises.get(id);
      if (loadPromise) {
        void loadPromise.then((loaded) => {
          if (reqId !== this.announcerRequestSeq) return;
          if (loaded) {
            this.playAnnouncerBuffer(loaded, reqId);
          } else {
            this.speakFallback(phrase);
          }
        });
        return;
      }
    }

    this.speakFallback(phrase);
  }
}
