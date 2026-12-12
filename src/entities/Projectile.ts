import Phaser from 'phaser';
import { ARENA_LEFT, ARENA_RIGHT } from '../config/constants';

export interface ActiveProjectile {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  damage: number;
  knockbackX: number;
  knockbackY: number;
  attackId: string;
  active: boolean;
}

export class ProjectileManager {
  private scene: Phaser.Scene;
  private items: ActiveProjectile[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public spawn(params: {
    textureKey: string;
    x: number;
    y: number;
    vx: number;
    vy?: number;
    damage: number;
    knockbackX: number;
    knockbackY: number;
    attackId: string;
    scale?: number;
  }): void {
    const sprite = this.scene.add
      .image(params.x, params.y, params.textureKey)
      .setDepth(42)
      .setScale(params.scale ?? 1.2)
      .setFlipX(params.vx < 0);

    this.items.push({
      sprite,
      vx: params.vx,
      vy: params.vy ?? 0,
      damage: params.damage,
      knockbackX: params.knockbackX,
      knockbackY: params.knockbackY,
      attackId: params.attackId,
      active: true,
    });
  }

  public update(
    dtSec: number,
    playerHurtbox: { x: number; y: number; width: number; height: number },
    onHitPlayer: (proj: ActiveProjectile) => void
  ): void {
    for (const p of this.items) {
      if (!p.active) continue;
      p.sprite.x += p.vx * dtSec;
      p.sprite.y += p.vy * dtSec;
      p.sprite.rotation += dtSec * 4;

      if (p.sprite.x < ARENA_LEFT - 120 || p.sprite.x > ARENA_RIGHT + 120) {
        p.active = false;
        p.sprite.destroy();
        continue;
      }

      const px = p.sprite.x;
      const py = p.sprite.y;
      if (
        px + 20 > playerHurtbox.x &&
        px - 20 < playerHurtbox.x + playerHurtbox.width &&
        py + 20 > playerHurtbox.y &&
        py - 20 < playerHurtbox.y + playerHurtbox.height
      ) {
        p.active = false;
        onHitPlayer(p);
        p.sprite.destroy();
      }
    }

    this.items = this.items.filter((p) => p.active);
  }
}
