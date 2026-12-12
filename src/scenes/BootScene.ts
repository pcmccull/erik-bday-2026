import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/constants';
import { StorageManager } from '../progression/StorageManager';
import { AudioManager } from '../audio/AudioManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.BOOT);
  }

  public create(): void {
    const storage = new StorageManager();
    const save = storage.load();
    AudioManager.getInstance().setVolumes(save.settings.musicVolume, save.settings.sfxVolume);

    // Unlock Web Audio on first user interaction anywhere on canvas
    const unlockOnce = () => AudioManager.getInstance().unlock();
    this.input.once('pointerdown', unlockOnce);
    this.input.keyboard?.once('keydown', unlockOnce);

    this.scene.start(SCENE_KEYS.PRELOAD);
  }
}
