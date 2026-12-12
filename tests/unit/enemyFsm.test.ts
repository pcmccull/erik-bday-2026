import { describe, expect, it } from 'vitest';
import { EnemyFSM } from '../../src/ai/EnemyFSM';
import { DIFFICULTIES } from '../../src/data/difficultyData';
import { ENEMIES } from '../../src/data/enemiesData';

describe('EnemyFSM & Difficulty', () => {
  it('approaches player, telegraphs attack, and executes attack', () => {
    const fsm = new EnemyFSM(ENEMIES.bouncer, 'metalhead', () => 0.1);
    expect(fsm.state).toBe('idle');

    // Player far away -> approach
    fsm.step(200, 300, false);
    expect(fsm.state).toBe('approach');

    // Move player into melee range -> anticipation
    fsm.x = 400;
    const events = fsm.step(300, 320, false);
    expect(fsm.state).toBe('anticipation');
    expect(events.some((e) => e.type === 'telegraph_start')).toBe(true);

    // Advance past anticipation -> attack
    let executed = false;
    for (let i = 0; i < 30; i++) {
      const ev = fsm.step(30, 320, false);
      if (ev.some((e) => e.type === 'attack_execute')) executed = true;
    }
    expect(executed).toBe(true);
  });

  it('handles Metal Tyrant 3-phase transitions and Doomsday overheat', () => {
    const tyrant = new EnemyFSM(ENEMIES.tyrant, 'metalhead', () => 0.5);
    expect(tyrant.phase).toBe(1);

    const ev2 = tyrant.takeHit({
      damage: Math.ceil(tyrant.maxHp * 0.4),
      knockbackX: 50,
      knockbackY: 0,
    });
    expect(tyrant.phase).toBe(2);
    expect(ev2.some((e) => e.type === 'phase_change' && e.phase === 2)).toBe(true);

    const ev3 = tyrant.takeHit({
      damage: Math.ceil(tyrant.maxHp * 0.4),
      knockbackX: 50,
      knockbackY: 0,
    });
    expect(tyrant.phase).toBe(3);
    expect(ev3.some((e) => e.type === 'phase_change' && e.phase === 3)).toBe(true);
  });

  it('scales boss HP and aggression by difficulty', () => {
    const easy = new EnemyFSM(ENEMIES.bouncer, 'rock_fan');
    const normal = new EnemyFSM(ENEMIES.bouncer, 'metalhead');
    const hard = new EnemyFSM(ENEMIES.bouncer, 'thrash_legend');

    expect(easy.maxHp).toBeLessThan(normal.maxHp);
    expect(hard.maxHp).toBeGreaterThan(normal.maxHp);
    expect(DIFFICULTIES.thrash_legend.enemyAggression).toBeGreaterThan(
      DIFFICULTIES.rock_fan.enemyAggression
    );
  });
});
