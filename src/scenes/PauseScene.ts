import Phaser from 'phaser';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';
import { MetalButton } from '../ui/MetalButton';

export class PauseScene extends Phaser.Scene {
  private levelNumber = 1;

  constructor() {
    super(SCENE_KEYS.PAUSE);
  }

  public init(data?: { levelNumber?: number }): void {
    this.levelNumber = data?.levelNumber ?? 1;
  }

  public create(): void {
    this.add.rectangle(GAME_WIDTH / 2, 360, GAME_WIDTH, 720, 0x05060a, 0.78);
    this.add.rectangle(GAME_WIDTH / 2, 360, 460, 380, 0x121420, 0.96).setStrokeStyle(3, 0xffd147);

    this.add
      .text(GAME_WIDTH / 2, 230, 'PAUSED', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '48px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const resume = () => {
      this.scene.resume(SCENE_KEYS.COMBAT);
      this.scene.stop();
    };

    new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 320,
      label: 'RESUME',
      primary: true,
      onClick: resume,
    });

    new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 392,
      label: 'RESTART LEVEL',
      onClick: () => {
        this.scene.stop(SCENE_KEYS.COMBAT);
        this.scene.start(SCENE_KEYS.COMBAT, { levelNumber: this.levelNumber });
      },
    });

    new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 464,
      label: 'MAIN MENU',
      onClick: () => {
        this.scene.stop(SCENE_KEYS.COMBAT);
        this.scene.start(SCENE_KEYS.MAIN_MENU);
      },
    });

    this.input.keyboard?.once('keydown-ESC', resume);
  }
}
