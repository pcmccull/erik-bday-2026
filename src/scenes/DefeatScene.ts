import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '../data/difficultyData';
import { StorageManager } from '../progression/StorageManager';
import { MetalButton } from '../ui/MetalButton';

export class DefeatScene extends Phaser.Scene {
  private levelNumber = 1;

  constructor() {
    super(SCENE_KEYS.DEFEAT);
  }

  public init(data?: { levelNumber?: number }): void {
    this.levelNumber = data?.levelNumber ?? 1;
  }

  public create(): void {
    const storage = new StorageManager();
    let settings = storage.load().settings;
    AudioManager.getInstance().playSfx('explosion');
    AudioManager.getInstance().announce('NOT METAL ENOUGH!');

    this.add.rectangle(GAME_WIDTH / 2, 360, GAME_WIDTH, 720, 0x0b0508, 0.94);

    const erik = this.add.sprite(300, 440, 'erik_sheet', 18).setScale(2.0);
    erik.play('erik_defeat');

    this.add
      .text(GAME_WIDTH / 2, 165, 'NOT METAL ENOUGH!', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '64px',
        color: '#ff3b30',
        stroke: '#000000',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 230, 'Get back up, crank the amp to 11, and shred again!', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        color: '#d5dce8',
      })
      .setOrigin(0.5);

    new MetalButton(this, {
      x: 720,
      y: 330,
      width: 340,
      height: 54,
      label: 'RETRY LEVEL',
      primary: true,
      onClick: () => {
        this.scene.start(SCENE_KEYS.COMBAT, { levelNumber: this.levelNumber });
      },
    });

    const diffBtn = new MetalButton(this, {
      x: 720,
      y: 410,
      width: 340,
      height: 50,
      label: `DIFFICULTY: ${DIFFICULTIES[settings.difficulty].label.toUpperCase()}`,
      onClick: () => {
        const idx = DIFFICULTY_ORDER.indexOf(settings.difficulty);
        const next = DIFFICULTY_ORDER[(idx + 1) % DIFFICULTY_ORDER.length];
        settings = storage.updateSettings({ difficulty: next }).settings;
        const save = storage.load();
        if (save.campaign) {
          save.campaign.difficulty = next;
          storage.saveCampaign(save.campaign);
        }
        diffBtn.setLabel(`DIFFICULTY: ${DIFFICULTIES[next].label.toUpperCase()}`);
      },
    });

    new MetalButton(this, {
      x: 720,
      y: 490,
      width: 340,
      height: 50,
      label: 'RETURN TO MAIN MENU',
      onClick: () => this.scene.start(SCENE_KEYS.MAIN_MENU),
    });
  }
}
