import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';
import type { LevelScoreBreakdown } from '../combat/ScoreCalculator';
import { getLevelConfig } from '../data/levelsData';
import { SPECIAL_ATTACKS, type SpecialId } from '../data/specialsData';
import { attachSpeakerSparks, drawSpeakerStack } from '../effects/SpeakerSparkEffect';
import { StorageManager } from '../progression/StorageManager';
import { MetalButton } from '../ui/MetalButton';

export interface VictorySceneData {
  levelNumber: number;
  scoreBreakdown: LevelScoreBreakdown;
  maxCombo: number;
  damageTaken: number;
  elapsedMs: number;
  unlockedSpecial?: SpecialId;
  totalCampaignScore: number;
}

export class VictoryScene extends Phaser.Scene {
  private payload!: VictorySceneData;

  constructor() {
    super(SCENE_KEYS.VICTORY);
  }

  public init(data: VictorySceneData): void {
    this.payload = data;
  }

  public create(): void {
    const level = getLevelConfig(this.payload.levelNumber);
    const save = new StorageManager().load();
    const audio = AudioManager.getInstance();
    audio.playSfx('crowd_cheer');
    audio.announce('HAPPY BIRTHDAY ERIK!');

    this.add.image(GAME_WIDTH / 2, 360, level.backgroundKey).setAlpha(0.45);
    this.add.rectangle(GAME_WIDTH / 2, 360, 1020, 590, 0x0d101a, 0.92).setStrokeStyle(4, 0xffd147);

    // Speaker stack behind Erik on left
    const speakerEmitters = drawSpeakerStack(this, 195, 435, 82, 175, {
      depth: 2,
      rows: 3,
      reducedMotion: save.settings.reducedMotion,
    }).map((p) => ({ ...p, directionX: 1 as const }));

    // Erik celebrating on left
    const erik = this.add.sprite(290, 420, 'erik_sheet', 17).setScale(2.1).setDepth(4);
    erik.play('erik_victory');
    if (!save.settings.reducedMotion) {
      this.tweens.add({
        targets: erik,
        y: 412,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    attachSpeakerSparks(this, speakerEmitters, {
      depth: 5,
      intervalMs: 260,
      reducedMotion: save.settings.reducedMotion,
      reducedFlash: save.settings.reducedFlash,
    });

    this.add
      .text(GAME_WIDTH / 2, 115, level.victoryMessage, {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '46px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 168, 'HAPPY BIRTHDAY ERIK!', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '28px',
        color: '#6be6ff',
        stroke: '#000000',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const sec = Math.floor(this.payload.elapsedMs / 1000);
    const lines = [
      `LEVEL SCORE       : ${this.payload.scoreBreakdown.totalLevelScore}`,
      `CAMPAIGN TOTAL    : ${this.payload.totalCampaignScore}`,
      `HIGHEST COMBO     : ${this.payload.maxCombo} HITS`,
      `DAMAGE TAKEN      : ${this.payload.damageTaken}`,
      `COMPLETION TIME   : ${sec}s`,
    ];

    this.add.text(470, 210, lines.join('\n'), {
      fontFamily: 'Consolas, monospace',
      fontSize: '23px',
      color: '#e6ebf5',
      lineSpacing: 12,
    });

    if (this.payload.unlockedSpecial) {
      const spec = SPECIAL_ATTACKS[this.payload.unlockedSpecial];
      this.add.rectangle(760, 455, 560, 82, 0x1e1326, 0.95).setStrokeStyle(3, 0x6be6ff);
      this.add
        .text(760, 440, `NEW SPECIAL UNLOCKED: ${spec.name.toUpperCase()}!`, {
          fontFamily: 'Impact, Arial Black, sans-serif',
          fontSize: '22px',
          color: '#6be6ff',
        })
        .setOrigin(0.5);
      this.add
        .text(760, 470, spec.description, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '16px',
          color: '#ffffff',
        })
        .setOrigin(0.5);
    }

    const nextLevel = this.payload.levelNumber + 1;
    new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 595,
      width: 340,
      height: 56,
      label: nextLevel <= 5 ? `CONTINUE TO LEVEL ${nextLevel}` : 'FINAL VICTORY!',
      primary: true,
      onClick: () => {
        if (nextLevel <= 5) {
          this.scene.start(SCENE_KEYS.LEVEL_INTRO, { levelNumber: nextLevel });
        } else {
          this.scene.start(SCENE_KEYS.FINAL_VICTORY);
        }
      },
    });
  }
}
