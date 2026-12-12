import Phaser from 'phaser';
import type { BossId } from '../data/enemiesData';

export function registerAllAnimations(anims: Phaser.Animations.AnimationManager): void {
  if (!anims.exists('erik_idle')) {
    const createErik = (
      key: string,
      frames: number[],
      frameRate: number,
      repeat: number
    ): void => {
      anims.create({
        key: `erik_${key}`,
        frames: anims.generateFrameNumbers('erik_sheet', { frames }),
        frameRate,
        repeat,
      });
    };

    createErik('idle', [0, 1], 5, -1);
    createErik('walk', [2, 3], 7, -1);
    createErik('run', [4, 2, 3], 10, -1);
    createErik('jump', [5], 8, 0);
    createErik('land', [6], 10, 0);
    createErik('punch', [7], 12, 0);
    createErik('kick', [8], 12, 0);
    createErik('guitar_swing', [9], 10, 0);
    createErik('jump_attack', [8, 9], 10, 0);
    createErik('block', [10], 8, 0);
    createErik('dodge', [11], 10, 0);
    createErik('hurt', [12], 10, 0);
    createErik('knockback', [13], 8, 0);
    createErik('fall', [14], 6, 0);
    createErik('getup', [15], 8, 0);
    createErik('special', [16, 19], 8, -1);
    createErik('victory', [17], 4, -1);
    createErik('defeat', [18], 4, 0);
  }

  const bosses: BossId[] = ['bouncer', 'overlord', 'reaper', 'doomsday', 'tyrant'];
  for (const id of bosses) {
    if (anims.exists(`${id}_idle`)) continue;
    const sheetKey = `${id}_sheet`;
    const createBoss = (
      key: string,
      frames: number[],
      frameRate: number,
      repeat: number
    ): void => {
      anims.create({
        key: `${id}_${key}`,
        frames: anims.generateFrameNumbers(sheetKey, { frames }),
        frameRate,
        repeat,
      });
    };

    createBoss('idle', [0], 4, -1);
    createBoss('approach', [0, 1], 6, -1);
    createBoss('retreat', [1, 0], 6, -1);
    createBoss('anticipation', [2], 6, 0);
    createBoss('attack', [3], 10, 0);
    createBoss('recover', [0], 6, 0);
    createBoss('block', [7], 6, 0);
    createBoss('dodge', [7], 8, 0);
    createBoss('stunned', [8], 8, -1);
    createBoss('knocked_down', [9], 6, 0);
    createBoss('special_attack', [4, 5, 6], 8, 0);
    createBoss('defeated', [11], 4, 0);
  }
}
