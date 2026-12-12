import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';
import { ENEMIES } from '../data/enemiesData';
import { getLevelConfig } from '../data/levelsData';
import { SPECIAL_ATTACKS, type SpecialId } from '../data/specialsData';
import { createNewCampaign, StorageManager } from '../progression/StorageManager';
import { MetalButton } from '../ui/MetalButton';
import { requestMobileFullscreen } from '../utils/fullscreen';

export class LevelIntroScene extends Phaser.Scene {
  private levelNumber = 1;
  private countdownStarted = false;

  constructor() {
    super(SCENE_KEYS.LEVEL_INTRO);
  }

  public init(data?: { levelNumber?: number }): void {
    this.levelNumber = data?.levelNumber ?? 1;
    this.countdownStarted = false;
  }

  public create(): void {
    const storage = new StorageManager();
    const save = storage.load();
    const campaign = save.campaign ?? createNewCampaign(save.settings.difficulty);
    if (!save.campaign) {
      storage.saveCampaign(campaign);
    }

    const level = getLevelConfig(this.levelNumber);
    const boss = ENEMIES[level.bossId];
    const audio = AudioManager.getInstance();
    audio.playMusic(level.musicTrack);
    audio.announce('PREPARE TO THRASH!');

    // Arena preview
    this.add.image(GAME_WIDTH / 2, 360, level.backgroundKey).setAlpha(0.45);
    this.add.rectangle(GAME_WIDTH / 2, 360, 1180, 620, 0x0b0c14, 0.72).setStrokeStyle(3, 0xffd147);

    // Level Header
    this.add
      .text(GAME_WIDTH / 2, 92, `LEVEL ${level.levelNumber}: ${level.title.toUpperCase()}`, {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '42px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 134, level.subtitle, {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: '18px',
        color: '#b8c4dc',
      })
      .setOrigin(0.5);

    // Erik Portrait (Left)
    this.add.rectangle(280, 305, 220, 220, 0x10121c).setStrokeStyle(4, 0xffd147);
    this.add.image(280, 305, 'erik_portrait').setDisplaySize(210, 210);
    this.add
      .text(280, 438, 'ERIK', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '30px',
        color: '#ffd147',
      })
      .setOrigin(0.5);

    // Animated VS
    const vs = this.add
      .text(GAME_WIDTH / 2, 305, 'VS', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '86px',
        color: '#ff3b30',
        stroke: '#000000',
        strokeThickness: 8,
      })
      .setOrigin(0.5);
    if (!save.settings.reducedMotion) {
      this.tweens.add({
        targets: vs,
        scale: 1.15,
        duration: 500,
        yoyo: true,
        repeat: -1,
      });
    }

    // Boss Portrait (Right)
    this.add.rectangle(1000, 305, 220, 220, 0x10121c).setStrokeStyle(4, boss.accentColor);
    this.add.image(1000, 305, `${boss.id}_portrait`).setDisplaySize(210, 210);
    this.add
      .text(1000, 438, boss.name.toUpperCase(), {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '28px',
        color: '#ff6b57',
      })
      .setOrigin(0.5);

    // Humorous opponent bio
    this.add
      .text(GAME_WIDTH / 2, 488, `"${boss.bio}"`, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '18px',
        fontStyle: 'italic',
        color: '#e6ebf5',
        wordWrap: { width: 980 },
        align: 'center',
      })
      .setOrigin(0.5);

    // Special selector if >1 unlocked
    let selectedSpecial: SpecialId = campaign.selectedSpecial;
    if (campaign.unlockedSpecials.length > 1) {
      const specBtn = new MetalButton(this, {
        x: GAME_WIDTH / 2,
        y: 552,
        width: 520,
        height: 44,
        fontSize: '18px',
        label: `SPECIAL: ${SPECIAL_ATTACKS[selectedSpecial].name.toUpperCase()}`,
        onClick: () => {
          const idx = campaign.unlockedSpecials.indexOf(selectedSpecial);
          selectedSpecial =
            campaign.unlockedSpecials[(idx + 1) % campaign.unlockedSpecials.length];
          campaign.selectedSpecial = selectedSpecial;
          storage.saveCampaign(campaign);
          specBtn.setLabel(`SPECIAL: ${SPECIAL_ATTACKS[selectedSpecial].name.toUpperCase()}`);
        },
      });
    } else {
      this.add
        .text(GAME_WIDTH / 2, 552, `SPECIAL EQUIPPED: ${SPECIAL_ATTACKS[selectedSpecial].name.toUpperCase()}`, {
          fontFamily: 'Arial Black, sans-serif',
          fontSize: '15px',
          color: '#6be6ff',
        })
        .setOrigin(0.5);
    }

    const countdownText = this.add
      .text(GAME_WIDTH / 2, 622, '', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '54px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setVisible(false);

    const fightBtn = new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 622,
      width: 300,
      height: 54,
      label: 'SHRED NOW!',
      primary: true,
      onClick: () => {
        requestMobileFullscreen(this);
        beginCountdown();
      },
    });

    const beginCountdown = () => {
      if (this.countdownStarted) return;
      this.countdownStarted = true;
      fightBtn.setVisible(false);
      countdownText.setVisible(true);

      const steps = ['3', '2', '1', 'FIGHT!'];
      let idx = 0;
      const tick = () => {
        if (idx >= steps.length) {
          this.scene.start(SCENE_KEYS.COMBAT, { levelNumber: this.levelNumber });
          return;
        }
        const label = steps[idx];
        countdownText.setText(label);
        if (label === 'FIGHT!') {
          audio.playSfx('countdown_go');
          audio.announce('FIGHT!');
        } else {
          audio.playSfx('countdown_tick');
        }
        idx += 1;
        this.time.delayedCall(420, tick);
      };
      tick();
    };
  }
}
