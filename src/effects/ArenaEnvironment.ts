import Phaser from 'phaser';
import { GAME_WIDTH, GROUND_Y } from '../config/constants';
import type { LevelConfig } from '../data/levelsData';
import { attachSpeakerSparks } from './SpeakerSparkEffect';

export class ArenaEnvironment {
  private scene: Phaser.Scene;
  private level: LevelConfig;
  private bgImage!: Phaser.GameObjects.Image;
  private spotlights: Phaser.GameObjects.Triangle[] = [];
  private neonRect: Phaser.GameObjects.Rectangle | null = null;
  private countdownText: Phaser.GameObjects.Text | null = null;
  private crowdSprites: Phaser.GameObjects.Rectangle[] = [];
  private remainingClockSec = 99;
  private clockAccumMs = 0;
  private reducedMotion = false;

  constructor(scene: Phaser.Scene, level: LevelConfig, reducedMotion = false) {
    this.scene = scene;
    this.level = level;
    this.reducedMotion = reducedMotion;
    this.build();
  }

  private build(): void {
    this.bgImage = this.scene.add
      .image(GAME_WIDTH / 2, 360, this.level.backgroundKey)
      .setDepth(0);

    // Subtle atmospheric floor grid lines for arcade depth
    const floor = this.scene.add.graphics().setDepth(2);
    floor.lineStyle(2, this.level.floorLineColor, 0.35);
    for (let x = 0; x <= GAME_WIDTH; x += 128) {
      floor.lineBetween(x, GROUND_Y, x + (x - 640) * 0.45, 720);
    }

    switch (this.level.environmentType) {
      case 'alley': {
        this.neonRect = this.scene.add
          .rectangle(570, 252, 240, 42, 0xff3b30, 0.28)
          .setDepth(3);
        this.createSteamVent(175, 445);
        this.createCrowdSilhouettes(14, 0x0b0810);
        break;
      }
      case 'city': {
        this.createSearchlights(0x6be6ff);
        this.createSmokePlume(1060, 470, 0x555b6e);
        break;
      }
      case 'toxic': {
        // Bubbling radioactive pool glow
        const pool = this.scene.add
          .ellipse(640, GROUND_Y + 8, 520, 22, 0x39d353, 0.25)
          .setDepth(3);
        this.scene.tweens.add({
          targets: pool,
          alpha: 0.48,
          scaleX: 1.06,
          duration: 1100,
          yoyo: true,
          repeat: -1,
        });
        this.createSmokePlume(290, 310, 0x39d353);
        break;
      }
      case 'fortress': {
        this.countdownText = this.scene.add
          .text(640, 220, '01:39', {
            fontFamily: 'Courier New, monospace',
            fontSize: '72px',
            fontStyle: 'bold',
            color: '#ff4522',
            stroke: '#220600',
            strokeThickness: 6,
          })
          .setOrigin(0.5)
          .setDepth(4);
        this.createSearchlights(0xff7a1a);
        break;
      }
      case 'stage': {
        this.createSearchlights(0xff2244);
        this.createStageFlames();
        this.createCrowdSilhouettes(24, 0x09050b);
        attachSpeakerSparks(
          this.scene,
          [
            { x: 75, y: 290, directionX: 1 },
            { x: 75, y: 410, directionX: 1 },
            { x: 180, y: 350, directionX: 1 },
            { x: 180, y: 490, directionX: 1 },
            { x: 1085, y: 350, directionX: -1 },
            { x: 1085, y: 490, directionX: -1 },
            { x: 1190, y: 290, directionX: -1 },
            { x: 1190, y: 410, directionX: -1 },
          ],
          {
            depth: 4,
            intervalMs: 300,
            reducedMotion: this.reducedMotion,
          }
        );
        break;
      }
    }
  }

  private createSteamVent(x: number, y: number): void {
    this.scene.time.addEvent({
      delay: 950,
      loop: true,
      callback: () => {
        if (this.reducedMotion) return;
        const puff = this.scene.add.circle(x, y, 12, 0xd5dce8, 0.26).setDepth(4);
        this.scene.tweens.add({
          targets: puff,
          y: y - 90,
          scale: 2.3,
          alpha: 0,
          duration: 1100,
          onComplete: () => puff.destroy(),
        });
      },
    });
  }

  private createSmokePlume(x: number, y: number, color: number): void {
    this.scene.time.addEvent({
      delay: 650,
      loop: true,
      callback: () => {
        if (this.reducedMotion) return;
        const smoke = this.scene.add
          .circle(x + Phaser.Math.Between(-20, 20), y, 16, color, 0.3)
          .setDepth(4);
        this.scene.tweens.add({
          targets: smoke,
          y: y - 130,
          x: smoke.x + Phaser.Math.Between(-25, 25),
          scale: 2.5,
          alpha: 0,
          duration: 1400,
          onComplete: () => smoke.destroy(),
        });
      },
    });
  }

  private createSearchlights(color: number): void {
    for (const sx of [260, 1020]) {
      const beam = this.scene.add
        .triangle(sx, 0, 0, 0, -90, 620, 90, 620, color, 0.1)
        .setOrigin(0.5, 0)
        .setDepth(3);
      this.spotlights.push(beam);
      if (!this.reducedMotion) {
        this.scene.tweens.add({
          targets: beam,
          angle: sx < 640 ? { from: -18, to: 22 } : { from: 18, to: -22 },
          duration: 2400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
    }
  }

  private createStageFlames(): void {
    this.scene.time.addEvent({
      delay: 320,
      loop: true,
      callback: () => {
        if (this.reducedMotion) return;
        for (const fx of [240, 440, 840, 1040]) {
          const flame = this.scene.add
            .image(fx + Phaser.Math.Between(-10, 10), GROUND_Y - 6, 'fx_flame')
            .setDepth(4)
            .setAlpha(0.75)
            .setScale(Phaser.Math.FloatBetween(0.9, 1.5));
          this.scene.tweens.add({
            targets: flame,
            y: GROUND_Y - 75,
            alpha: 0,
            scale: 0.4,
            duration: 480,
            onComplete: () => flame.destroy(),
          });
        }
      },
    });
  }

  private createCrowdSilhouettes(count: number, color: number): void {
    const spacing = GAME_WIDTH / count;
    for (let i = 0; i < count; i++) {
      const bar = this.scene.add
        .rectangle(i * spacing + spacing / 2, GROUND_Y - 22, 26, 48, color, 0.65)
        .setDepth(3);
      this.crowdSprites.push(bar);
    }
  }

  public update(dtMs: number, cameraOffsetX: number): void {
    // Parallax shift
    this.bgImage.x = GAME_WIDTH / 2 - cameraOffsetX * 0.04;

    if (this.neonRect && !this.reducedMotion) {
      this.neonRect.alpha = Math.sin(this.scene.time.now * 0.015) > 0.2 ? 0.34 : 0.1;
    }

    if (this.countdownText) {
      this.clockAccumMs += dtMs;
      if (this.clockAccumMs >= 1000) {
        this.clockAccumMs -= 1000;
        this.remainingClockSec = Math.max(0, this.remainingClockSec - 1);
        const mm = String(Math.floor(this.remainingClockSec / 60)).padStart(2, '0');
        const ss = String(this.remainingClockSec % 60).padStart(2, '0');
        this.countdownText.setText(`${mm}:${ss}`);
      }
    }

    if (this.crowdSprites.length > 0 && !this.reducedMotion) {
      const t = this.scene.time.now * 0.008;
      for (let i = 0; i < this.crowdSprites.length; i++) {
        this.crowdSprites[i].y = GROUND_Y - 22 + Math.sin(t + i * 0.7) * 5;
      }
    }
  }
}
