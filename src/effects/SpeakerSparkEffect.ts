import Phaser from 'phaser';

export interface SpeakerEmitterPoint {
  x: number;
  y: number;
  directionX?: -1 | 0 | 1;
}

export interface SpeakerSparkOptions {
  depth?: number;
  intervalMs?: number;
  reducedMotion?: boolean;
  reducedFlash?: boolean;
}

export interface SpeakerStackOptions {
  depth?: number;
  rows?: number;
  reducedMotion?: boolean;
}

const SPARK_TINTS = [0x6be6ff, 0xffffff, 0xffd147, 0x80d8ff];

/**
 * Draws a retro heavy-metal speaker cabinet stack and returns emitter points
 * centered on each speaker cone for electric spark effects.
 */
export function drawSpeakerStack(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  options?: SpeakerStackOptions
): SpeakerEmitterPoint[] {
  const depth = options?.depth ?? 5;
  const rows = options?.rows ?? 3;
  const reducedMotion = options?.reducedMotion ?? false;
  const emitters: SpeakerEmitterPoint[] = [];

  // Cabinet body
  scene.add
    .rectangle(x, y, width, height, 0x151722, 0.96)
    .setStrokeStyle(2, 0x2b3042)
    .setDepth(depth);

  // Top amp head stripe & power LED
  const ampHeight = Math.max(12, Math.floor(height * 0.08));
  const topY = y - height / 2 + ampHeight / 2 + 4;
  scene.add
    .rectangle(x, topY, width - 8, ampHeight, 0x1f2334, 1)
    .setStrokeStyle(1, 0x3f465e)
    .setDepth(depth + 0.1);
  scene.add.circle(x + width / 2 - 12, topY, 3, 0xff3b30, 1).setDepth(depth + 0.2);

  // Speaker cone rows (2 cones per row)
  const gridTop = y - height / 2 + ampHeight + 10;
  const gridBottom = y + height / 2 - 8;
  const rowHeight = (gridBottom - gridTop) / rows;
  const coneRadius = Math.max(8, Math.min(width * 0.18, rowHeight * 0.36));
  const colOffset = width * 0.23;

  for (let r = 0; r < rows; r++) {
    const cy = gridTop + rowHeight * (r + 0.5);
    scene.add
      .rectangle(x, cy, width - 12, rowHeight - 6, 0x10121b, 0.9)
      .setStrokeStyle(1, 0x252a3a)
      .setDepth(depth + 0.1);

    for (const side of [-1, 1] as const) {
      const cx = x + side * colOffset;
      const cone = scene.add
        .circle(cx, cy, coneRadius, 0x0b0d14, 1)
        .setStrokeStyle(2, 0x3f465e)
        .setDepth(depth + 0.2);

      scene.add.circle(cx, cy, coneRadius * 0.36, 0x222738, 1).setDepth(depth + 0.25);

      if (!reducedMotion) {
        scene.tweens.add({
          targets: cone,
          scale: 1.07,
          duration: 240,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }

      emitters.push({ x: cx, y: cy });
    }
  }

  return emitters;
}

/**
 * Periodically emits crackling electric arcs and spark particles from speaker cones.
 */
export function attachSpeakerSparks(
  scene: Phaser.Scene,
  emitters: SpeakerEmitterPoint[],
  options?: SpeakerSparkOptions
): void {
  if (emitters.length === 0 || options?.reducedMotion) return;

  const depth = options?.depth ?? 7;
  const intervalMs = options?.intervalMs ?? 260;
  const arcAlpha = options?.reducedFlash ? 0.45 : 0.95;
  const arcGfx = scene.add.graphics().setDepth(depth);

  scene.time.addEvent({
    delay: intervalMs,
    loop: true,
    callback: () => {
      if (!scene.sys.isActive()) return;

      const burstCount = Phaser.Math.Between(1, Math.min(2, emitters.length));
      arcGfx.clear();

      for (let b = 0; b < burstCount; b++) {
        const pt = Phaser.Utils.Array.GetRandom(emitters);
        const dirX = pt.directionX ?? 0;

        // 1. Crackling electric arc
        const segments = Phaser.Math.Between(3, 5);
        const totalLength = Phaser.Math.Between(28, 68);
        const baseAngle =
          dirX === 1
            ? Phaser.Math.FloatBetween(-0.85, 0.85)
            : dirX === -1
              ? Math.PI + Phaser.Math.FloatBetween(-0.85, 0.85)
              : Phaser.Math.FloatBetween(0, Math.PI * 2);

        const points: Array<{ x: number; y: number }> = [{ x: pt.x, y: pt.y }];
        let curX = pt.x;
        let curY = pt.y;
        const stepLen = totalLength / segments;

        for (let s = 1; s <= segments; s++) {
          const jitterAngle = baseAngle + Phaser.Math.FloatBetween(-0.7, 0.7);
          curX += Math.cos(jitterAngle) * stepLen;
          curY += Math.sin(jitterAngle) * stepLen;
          points.push({ x: curX, y: curY });
        }

        arcGfx.lineStyle(3, 0x6be6ff, arcAlpha);
        arcGfx.beginPath();
        arcGfx.moveTo(points[0].x, points[0].y);
        for (let s = 1; s < points.length; s++) {
          arcGfx.lineTo(points[s].x, points[s].y);
        }
        arcGfx.strokePath();

        arcGfx.lineStyle(1.5, 0xffffff, arcAlpha);
        arcGfx.beginPath();
        arcGfx.moveTo(points[0].x, points[0].y);
        for (let s = 1; s < points.length; s++) {
          arcGfx.lineTo(points[s].x, points[s].y);
        }
        arcGfx.strokePath();

        // 2. Electric spark particles
        const sparkCount = Phaser.Math.Between(3, 5);
        for (let i = 0; i < sparkCount; i++) {
          const tint = Phaser.Utils.Array.GetRandom(SPARK_TINTS);
          const spark = scene.add
            .image(pt.x, pt.y, 'fx_spark')
            .setTint(tint)
            .setScale(Phaser.Math.FloatBetween(0.55, 1.15))
            .setDepth(depth);

          const sparkAngle =
            dirX === 1
              ? Phaser.Math.FloatBetween(-1.05, 1.05)
              : dirX === -1
                ? Math.PI + Phaser.Math.FloatBetween(-1.05, 1.05)
                : Phaser.Math.FloatBetween(0, Math.PI * 2);
          const dist = Phaser.Math.Between(40, 105);
          const dropY = Phaser.Math.Between(20, 50);

          scene.tweens.add({
            targets: spark,
            x: pt.x + Math.cos(sparkAngle) * dist,
            y: pt.y + Math.sin(sparkAngle) * dist + dropY,
            alpha: 0,
            scale: 0.15,
            duration: Phaser.Math.Between(260, 420),
            ease: 'Cubic.easeOut',
            onComplete: () => spark.destroy(),
          });
        }
      }

      scene.time.delayedCall(110, () => {
        if (!scene.sys.isActive()) return;
        arcGfx.clear();
      });
    },
  });
}
