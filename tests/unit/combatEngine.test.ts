import { describe, expect, it } from 'vitest';
import { CombatEngine, type CombatInputState } from '../../src/combat/CombatEngine';
import { COMBAT_CONFIG } from '../../src/data/combatConfig';

function idleInput(): CombatInputState {
  return {
    left: false,
    right: false,
    jumpJustPressed: false,
    attackJustPressed: false,
    blockHeld: false,
    blockJustPressed: false,
    dodgeJustPressed: false,
    specialJustPressed: false,
  };
}

describe('CombatEngine', () => {
  it('detects AABB hitbox overlap and applies punch/kick/guitar_swing 3-hit combo', () => {
    const engine = new CombatEngine({
      enemyMaxHp: 100,
      enemyX: 395,
      rng: () => 0.99, // no crits for deterministic damage
    });

    // Hit 1: Punch (5 dmg)
    engine.step(16, { ...idleInput(), attackJustPressed: true });
    expect(engine.player.state).toBe('punch');
    for (let i = 0; i < 15; i++) engine.step(20, idleInput());
    expect(engine.enemyHp).toBe(95);

    // Hit 2: Kick (8 dmg)
    engine.step(16, { ...idleInput(), attackJustPressed: true });
    expect(engine.player.state).toBe('kick');
    for (let i = 0; i < 18; i++) engine.step(20, idleInput());
    expect(engine.enemyHp).toBe(87);

    // Hit 3: Guitar Swing (12 dmg)
    engine.step(16, { ...idleInput(), attackJustPressed: true });
    expect(engine.player.state).toBe('guitar_swing');
    for (let i = 0; i < 24; i++) engine.step(20, idleInput());
    expect(engine.enemyHp).toBe(75);
    expect(engine.stats.maxCombo).toBe(3);
  });

  it('supports input buffering during active attack recovery', () => {
    const engine = new CombatEngine({
      enemyMaxHp: 100,
      enemyX: 400,
      rng: () => 0.99,
    });
    engine.step(16, { ...idleInput(), attackJustPressed: true });
    expect(engine.player.state).toBe('punch');

    // Step almost to end of punch, then buffer next attack
    for (let i = 0; i < 10; i++) engine.step(20, idleInput());
    engine.step(20, { ...idleInput(), attackJustPressed: true });

    // Finish punch; buffered kick should immediately start
    for (let i = 0; i < 8; i++) engine.step(20, idleInput());
    expect(engine.player.state).toBe('kick');
  });

  it('reduces damage by 75% on regular block and 100% on perfect block', () => {
    const engine = new CombatEngine({ enemyMaxHp: 100 });

    // Regular block (hold block for >200ms before hit)
    engine.step(20, { ...idleInput(), blockHeld: true, blockJustPressed: true });
    for (let i = 0; i < 12; i++) {
      engine.step(20, { ...idleInput(), blockHeld: true });
    }
    const blockedHit = engine.applyDamageToPlayer({
      damage: 20,
      knockbackX: -100,
      knockbackY: 0,
      attackId: 'heavy_punch',
    });
    expect(blockedHit?.blocked).toBe(true);
    expect(blockedHit?.perfectBlock).toBe(false);
    expect(blockedHit?.damage).toBe(5);
    expect(engine.player.hp).toBe(95);

    // Perfect block on fresh block press
    const engine2 = new CombatEngine({ enemyMaxHp: 100 });
    engine2.step(16, { ...idleInput(), blockHeld: true, blockJustPressed: true });
    const perfectHit = engine2.applyDamageToPlayer({
      damage: 20,
      knockbackX: -100,
      knockbackY: 0,
      attackId: 'heavy_punch',
    });
    expect(perfectHit?.perfectBlock).toBe(true);
    expect(perfectHit?.damage).toBe(0);
    expect(engine2.player.hp).toBe(100);
    expect(engine2.metalMeter).toBe(COMBAT_CONFIG.metalMeter.onPerfectBlock);
  });

  it('fills Metal Meter and activates special attack when full', () => {
    const engine = new CombatEngine({
      enemyMaxHp: 100,
      enemyX: 520,
      selectedSpecial: 'symphony_of_destruction',
    });
    expect(engine.addMetalMeter(100)).toBe(true);
    expect(engine.metalMeter).toBe(100);

    const res = engine.step(16, { ...idleInput(), specialJustPressed: true });
    expect(res.specialActivated).toBe('symphony_of_destruction');
    expect(engine.metalMeter).toBe(0);
    expect(engine.enemyHp).toBe(72); // 100 - 28
  });

  it('transitions to victory and defeat outcomes properly', () => {
    const winEngine = new CombatEngine({
      enemyMaxHp: 20,
      enemyX: 420,
      selectedSpecial: 'symphony_of_destruction',
    });
    winEngine.addMetalMeter(100);
    const winRes = winEngine.step(16, { ...idleInput(), specialJustPressed: true });
    expect(winRes.outcome).toBe('victory');
    expect(winEngine.stats.finishedWithSpecial).toBe(true);

    const loseEngine = new CombatEngine({ enemyMaxHp: 100 });
    loseEngine.applyDamageToPlayer({
      damage: 120,
      knockbackX: -200,
      knockbackY: 0,
      attackId: 'lethal',
    });
    expect(loseEngine.getOutcome()).toBe('defeat');
  });
});
