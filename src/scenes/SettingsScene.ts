import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '../data/difficultyData';
import { StorageManager } from '../progression/StorageManager';
import { MetalButton } from '../ui/MetalButton';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.SETTINGS);
  }

  public create(): void {
    const storage = new StorageManager();
    let settings = storage.load().settings;

    this.add.image(GAME_WIDTH / 2, 360, 'bg_title').setAlpha(0.35);
    this.add.rectangle(GAME_WIDTH / 2, 360, 1020, 600, 0x10121c, 0.94).setStrokeStyle(3, 0xffd147);

    this.add
      .text(GAME_WIDTH / 2, 105, 'SETTINGS', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '44px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const diffBtn = new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 185,
      width: 520,
      height: 50,
      label: `DIFFICULTY: ${DIFFICULTIES[settings.difficulty].label.toUpperCase()}`,
      onClick: () => {
        const idx = DIFFICULTY_ORDER.indexOf(settings.difficulty);
        const next = DIFFICULTY_ORDER[(idx + 1) % DIFFICULTY_ORDER.length];
        settings = storage.updateSettings({ difficulty: next }).settings;
        diffBtn.setLabel(`DIFFICULTY: ${DIFFICULTIES[settings.difficulty].label.toUpperCase()}`);
      },
    });

    const cycleVol = (val: number): number => (val >= 0.95 ? 0 : Math.min(1, Number((val + 0.25).toFixed(2))));

    const musicBtn = new MetalButton(this, {
      x: 410,
      y: 260,
      width: 340,
      height: 48,
      label: `MUSIC VOLUME: ${Math.round(settings.musicVolume * 100)}%`,
      onClick: () => {
        const next = cycleVol(settings.musicVolume);
        settings = storage.updateSettings({ musicVolume: next }).settings;
        AudioManager.getInstance().setVolumes(settings.musicVolume, settings.sfxVolume);
        musicBtn.setLabel(`MUSIC VOLUME: ${Math.round(settings.musicVolume * 100)}%`);
      },
    });

    const sfxBtn = new MetalButton(this, {
      x: 870,
      y: 260,
      width: 340,
      height: 48,
      label: `SFX VOLUME: ${Math.round(settings.sfxVolume * 100)}%`,
      onClick: () => {
        const next = cycleVol(settings.sfxVolume);
        settings = storage.updateSettings({ sfxVolume: next }).settings;
        AudioManager.getInstance().setVolumes(settings.musicVolume, settings.sfxVolume);
        sfxBtn.setLabel(`SFX VOLUME: ${Math.round(settings.sfxVolume * 100)}%`);
      },
    });

    const shakeBtn = new MetalButton(this, {
      x: 410,
      y: 335,
      width: 340,
      height: 48,
      label: `SCREEN SHAKE: ${settings.reducedShake ? 'REDUCED' : 'FULL'}`,
      onClick: () => {
        settings = storage.updateSettings({ reducedShake: !settings.reducedShake }).settings;
        shakeBtn.setLabel(`SCREEN SHAKE: ${settings.reducedShake ? 'REDUCED' : 'FULL'}`);
      },
    });

    const flashBtn = new MetalButton(this, {
      x: 870,
      y: 335,
      width: 340,
      height: 48,
      label: `FLASH EFFECTS: ${settings.reducedFlash ? 'REDUCED' : 'FULL'}`,
      onClick: () => {
        settings = storage.updateSettings({ reducedFlash: !settings.reducedFlash }).settings;
        flashBtn.setLabel(`FLASH EFFECTS: ${settings.reducedFlash ? 'REDUCED' : 'FULL'}`);
      },
    });

    const motionBtn = new MetalButton(this, {
      x: 410,
      y: 410,
      width: 340,
      height: 48,
      label: `MOTION EFFECTS: ${settings.reducedMotion ? 'REDUCED' : 'FULL'}`,
      onClick: () => {
        settings = storage.updateSettings({ reducedMotion: !settings.reducedMotion }).settings;
        motionBtn.setLabel(`MOTION EFFECTS: ${settings.reducedMotion ? 'REDUCED' : 'FULL'}`);
      },
    });

    const touchModes: Array<'auto' | 'always' | 'off'> = ['auto', 'always', 'off'];
    const touchBtn = new MetalButton(this, {
      x: 870,
      y: 410,
      width: 340,
      height: 48,
      label: `TOUCH CONTROLS: ${settings.touchControlsMode.toUpperCase()}`,
      onClick: () => {
        const next = touchModes[(touchModes.indexOf(settings.touchControlsMode) + 1) % 3];
        settings = storage.updateSettings({ touchControlsMode: next }).settings;
        touchBtn.setLabel(`TOUCH CONTROLS: ${settings.touchControlsMode.toUpperCase()}`);
      },
    });

    const resetBtn = new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 495,
      width: 340,
      height: 46,
      label: 'RESET SAVE DATA',
      onClick: () => {
        storage.clearAll();
        settings = storage.load().settings;
        resetBtn.setLabel('SAVE DATA CLEARED!');
      },
    });

    new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 590,
      width: 280,
      height: 54,
      label: 'BACK TO MENU',
      primary: true,
      onClick: () => this.scene.start(SCENE_KEYS.MAIN_MENU),
    });
  }
}
