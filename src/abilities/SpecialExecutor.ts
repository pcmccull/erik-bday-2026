import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { GROUND_Y } from '../config/constants';
import { SPECIAL_ATTACKS, type SpecialId } from '../data/specialsData';
import type { EffectsManager } from '../effects/EffectsManager';

export class SpecialExecutor {
  public static triggerVisuals(
    scene: Phaser.Scene,
    effects: EffectsManager,
    specialId: SpecialId,
    playerX: number,
    playerY: number,
    facing: 1 | -1,
    enemyX: number
  ): void {
    const spec = SPECIAL_ATTACKS[specialId];
    const audio = AudioManager.getInstance();
    effects.showCallout(spec.name.toUpperCase() + '!', `#${spec.primaryColor.toString(16).padStart(6, '0')}`);

    switch (specialId) {
      case 'symphony_of_destruction': {
        audio.playSfx('special_symphony');
        effects.cameraShake(280, 0.014);
        effects.flashScreen(0xff4422, 110);
        for (let i = 0; i < 4; i++) {
          const wave = scene.add
            .image(playerX + facing * 30, playerY - 78, 'fx_soundwave')
            .setDepth(48)
            .setFlipX(facing < 0)
            .setScale(0.9 + i * 0.25);
          scene.tweens.add({
            targets: wave,
            x: playerX + facing * (spec.range + i * 50),
            scaleX: 2.2,
            scaleY: 2.0,
            alpha: 0,
            duration: 420 + i * 60,
            onComplete: () => wave.destroy(),
          });
        }
        effects.spawnHitSparks(enemyX, GROUND_Y - 90, 0xffd147, 16);
        break;
      }

      case 'headbangers_fury': {
        audio.playSfx('special_fury');
        effects.cameraShake(320, 0.016);
        effects.flashScreen(0xff7a1a, 120);
        for (let i = 0; i < 10; i++) {
          const flame = scene.add
            .image(
              Phaser.Math.Linear(playerX, enemyX, i / 10),
              GROUND_Y - 75 + Phaser.Math.Between(-25, 25),
              'fx_flame'
            )
            .setDepth(48)
            .setScale(1.6);
          scene.tweens.add({
            targets: flame,
            alpha: 0,
            scale: 0.4,
            duration: 380,
            delay: i * 28,
            onComplete: () => flame.destroy(),
          });
        }
        effects.spawnHitSparks(enemyX, GROUND_Y - 95, 0xff4500, 18);
        break;
      }

      case 'rust_in_peace': {
        audio.playSfx('special_rust');
        effects.cameraShake(340, 0.018);
        effects.flashScreen(0x39d353, 150);
        const bolts = scene.add.graphics().setDepth(49);
        bolts.lineStyle(5, 0xa8ff5c, 1);
        for (let b = 0; b < 5; b++) {
          let bx = playerX + facing * (40 + b * 75);
          let by = 60;
          bolts.beginPath();
          bolts.moveTo(bx, by);
          while (by < GROUND_Y) {
            by += 65;
            bx += Phaser.Math.Between(-35, 35);
            bolts.lineTo(bx, Math.min(GROUND_Y, by));
          }
          bolts.strokePath();
        }
        scene.tweens.add({
          targets: bolts,
          alpha: 0,
          duration: 420,
          onComplete: () => bolts.destroy(),
        });
        effects.spawnHitSparks(enemyX, GROUND_Y - 80, 0x39d353, 20);
        break;
      }

      case 'tornado_of_souls': {
        audio.playSfx('special_tornado');
        effects.cameraShake(360, 0.016);
        effects.flashScreen(0x6be6ff, 120);
        for (let i = 0; i < 8; i++) {
          const ring = scene.add
            .ellipse(enemyX, GROUND_Y - 30 - i * 28, 120 - i * 8, 28, 0x6be6ff, 0.55)
            .setDepth(48);
          scene.tweens.add({
            targets: ring,
            scaleX: 1.7,
            y: ring.y - 90,
            alpha: 0,
            duration: 520,
            delay: i * 35,
            onComplete: () => ring.destroy(),
          });
        }
        effects.spawnHitSparks(enemyX, GROUND_Y - 110, 0xb84dff, 22);
        break;
      }

      case 'holy_wars': {
        audio.playSfx('special_holy_wars');
        effects.cameraShake(520, 0.025);
        effects.flashScreen(0xffd147, 200);
        scene.cameras.main.zoomTo(1.12, 180);
        scene.time.delayedCall(460, () => {
          scene.cameras.main.zoomTo(1.0, 260);
        });
        const blast = scene.add
          .image(enemyX, GROUND_Y - 95, 'fx_energy_blast')
          .setDepth(52)
          .setScale(1.2);
        scene.tweens.add({
          targets: blast,
          scale: 5.5,
          alpha: 0,
          duration: 560,
          ease: 'Cubic.easeOut',
          onComplete: () => blast.destroy(),
        });
        effects.spawnHitSparks(enemyX, GROUND_Y - 95, 0xffd147, 28);
        break;
      }
    }
  }
}
