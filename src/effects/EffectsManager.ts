import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { PERFORMANCE_CALLOUTS } from '../data/scoringData';
import type { GameSettings } from '../progression/StorageManager';

export class EffectsManager {
  private scene: Phaser.Scene;
  private settings: GameSettings;
  private lastCalloutCombo = 0;

  constructor(scene: Phaser.Scene, settings: GameSettings) {
    this.scene = scene;
    this.settings = settings;
  }

  public updateSettings(settings: GameSettings): void {
    this.settings = settings;
  }

  public cameraShake(durationMs: number, intensity: number): void {
    if (this.settings.reducedShake) return;
    this.scene.cameras.main.shake(durationMs, intensity);
  }

  public flashScreen(colorHex: number, durationMs = 120): void {
    if (this.settings.reducedFlash) return;
    const r = (colorHex >> 16) & 0xff;
    const g = (colorHex >> 8) & 0xff;
    const b = colorHex & 0xff;
    this.scene.cameras.main.flash(durationMs, r, g, b, false);
  }

  public spawnHitSparks(x: number, y: number, tint = 0xffd147, count = 10): void {
    if (this.settings.reducedMotion) count = Math.min(count, 4);
    for (let i = 0; i < count; i++) {
      const img = this.scene.add
        .image(x, y, 'fx_spark')
        .setTint(tint)
        .setDepth(45)
        .setScale(Phaser.Math.FloatBetween(0.7, 1.4));
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.FloatBetween(90, 290);
      this.scene.tweens.add({
        targets: img,
        x: x + Math.cos(angle) * speed * 0.25,
        y: y + Math.sin(angle) * speed * 0.25,
        alpha: 0,
        scale: 0.2,
        duration: 240,
        ease: 'Cubic.easeOut',
        onComplete: () => img.destroy(),
      });
    }
  }

  public spawnGuitarTrail(x: number, y: number, facing: 1 | -1, color = 0xff3b30): void {
    const arc = this.scene.add.graphics().setDepth(32);
    arc.lineStyle(6, color, 0.9);
    const startAngle = facing === 1 ? -1.1 : Math.PI - 0.6;
    const endAngle = facing === 1 ? 0.6 : Math.PI + 1.1;
    arc.beginPath();
    arc.arc(x, y - 75, 76, startAngle, endAngle, false);
    arc.strokePath();

    this.scene.tweens.add({
      targets: arc,
      alpha: 0,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 180,
      onComplete: () => arc.destroy(),
    });
  }

  public spawnDamageNumber(
    x: number,
    y: number,
    damage: number,
    options?: { isCrit?: boolean; blocked?: boolean; perfectBlock?: boolean }
  ): void {
    let textStr = `${damage}`;
    let color = '#ffffff';
    let fontSize = '26px';

    if (options?.perfectBlock) {
      textStr = 'PERFECT BLOCK!';
      color = '#6be6ff';
      fontSize = '22px';
    } else if (options?.blocked) {
      textStr = `${damage} (BLOCKED)`;
      color = '#b0bac9';
      fontSize = '18px';
    } else if (options?.isCrit) {
      textStr = `${damage}!`;
      color = '#ffd147';
      fontSize = '34px';
    }

    const txt = this.scene.add
      .text(x, y - 20, textStr, {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize,
        color,
        stroke: '#000000',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(55);

    this.scene.tweens.add({
      targets: txt,
      y: y - 75,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  public showCallout(text: string, color = '#ffd147'): void {
    const banner = this.scene.add
      .text(640, 210, text, {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '42px',
        color,
        stroke: '#000000',
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(65)
      .setScale(0.6);

    this.scene.tweens.add({
      targets: banner,
      scale: 1.08,
      duration: 140,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: banner,
          y: 175,
          alpha: 0,
          duration: 580,
          delay: 280,
          onComplete: () => banner.destroy(),
        });
      },
    });
  }

  public checkComboCallout(comboCount: number): void {
    if (comboCount < 2) {
      this.lastCalloutCombo = 0;
      return;
    }
    for (let i = PERFORMANCE_CALLOUTS.length - 1; i >= 0; i--) {
      const c = PERFORMANCE_CALLOUTS[i];
      if (comboCount >= c.minCombo && this.lastCalloutCombo < c.minCombo) {
        this.lastCalloutCombo = c.minCombo;
        this.showCallout(c.text, c.color);
        if (
          c.text === 'NICE RIFF!' ||
          c.text === 'THRASH COMBO!' ||
          c.text === 'TOTAL DESTRUCTION!'
        ) {
          AudioManager.getInstance().announce(c.text);
        }
        break;
      }
    }
  }
}
