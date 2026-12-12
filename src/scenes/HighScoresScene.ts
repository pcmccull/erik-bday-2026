import Phaser from 'phaser';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';
import { DIFFICULTIES } from '../data/difficultyData';
import { ACHIEVEMENTS } from '../data/scoringData';
import { StorageManager } from '../progression/StorageManager';
import { MetalButton } from '../ui/MetalButton';

export class HighScoresScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.HIGH_SCORES);
  }

  public create(): void {
    const save = new StorageManager().load();

    this.add.image(GAME_WIDTH / 2, 360, 'bg_title').setAlpha(0.35);
    this.add.rectangle(GAME_WIDTH / 2, 360, 1080, 600, 0x10121c, 0.94).setStrokeStyle(3, 0xffd147);

    this.add
      .text(GAME_WIDTH / 2, 105, 'HIGH SCORES & ACHIEVEMENTS', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '40px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    // Left: Top Scores
    this.add.text(150, 165, 'TOP SCORES', {
      fontFamily: 'Impact, Arial Black, sans-serif',
      fontSize: '26px',
      color: '#ff7a1a',
    });

    if (save.highScores.length === 0) {
      this.add.text(150, 215, 'No scores recorded yet.\nGo shred some bosses!', {
        fontFamily: 'Consolas, monospace',
        fontSize: '20px',
        color: '#b0bac9',
      });
    } else {
      save.highScores.slice(0, 7).forEach((entry, i) => {
        this.add.text(
          150,
          215 + i * 38,
          `#${i + 1}  ${String(entry.score).padStart(6, ' ')} pts  [${DIFFICULTIES[entry.difficulty].label}]`,
          {
            fontFamily: 'Consolas, monospace',
            fontSize: '20px',
            color: i === 0 ? '#ffd147' : '#e6ebf5',
          }
        );
      });
    }

    // Right: Achievements
    this.add.text(680, 165, 'ACHIEVEMENTS', {
      fontFamily: 'Impact, Arial Black, sans-serif',
      fontSize: '26px',
      color: '#6be6ff',
    });

    Object.values(ACHIEVEMENTS).forEach((ach, i) => {
      const unlocked = save.achievements.includes(ach.id);
      this.add.text(
        680,
        215 + i * 64,
        `${unlocked ? '[X]' : '[ ]'} ${ach.title} (+${ach.bonusPoints})\n    ${ach.description}`,
        {
          fontFamily: 'Consolas, monospace',
          fontSize: '16px',
          color: unlocked ? '#39d353' : '#78829e',
        }
      );
    });

    new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 605,
      label: 'BACK TO MENU',
      primary: true,
      onClick: () => this.scene.start(SCENE_KEYS.MAIN_MENU),
    });
  }
}
