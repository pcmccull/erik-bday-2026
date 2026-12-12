import { describe, expect, it } from 'vitest';
import { calculateLevelScore } from '../../src/combat/ScoreCalculator';
import { LEVELS } from '../../src/data/levelsData';
import { InputManager } from '../../src/input/InputManager';
import { createNewCampaign, StorageManager } from '../../src/progression/StorageManager';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  key(index: number) {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
}

describe('Progression, Scoring & InputManager', () => {
  it('persists campaign progression, high scores, and achievements', () => {
    const mem = new MemoryStorage();
    const store = new StorageManager(mem);

    const campaign = createNewCampaign('metalhead');
    campaign.currentLevel = 3;
    campaign.unlockedSpecials.push('headbangers_fury');
    store.saveCampaign(campaign);
    store.unlockAchievements(['perfect_victory', 'guitar_hero']);
    store.recordHighScore({
      score: 12500,
      difficulty: 'metalhead',
      levelsCleared: 5,
      dateIso: '2026-12-12T00:00:00Z',
    });

    const reloaded = new StorageManager(mem).load();
    expect(reloaded.campaign?.currentLevel).toBe(3);
    expect(reloaded.campaign?.unlockedSpecials).toContain('headbangers_fury');
    expect(reloaded.achievements).toContain('perfect_victory');
    expect(reloaded.highScores[0].score).toBe(12500);
  });

  it('calculates scores and unlocks achievements accurately', () => {
    const res = calculateLevelScore({
      stats: {
        hitsLanded: 15,
        maxCombo: 7,
        currentCombo: 0,
        perfectBlocks: 2,
        consecutiveBlocks: 3,
        maxConsecutiveBlocks: 3,
        specialsUsed: 1,
        damageTaken: 0,
        elapsedMs: 45000,
        finishedWithSpecial: true,
      },
      remainingHp: 100,
      difficulty: 'thrash_legend',
      levelNumber: 5,
    });

    expect(res.newlyEarnedAchievements).toContain('perfect_victory');
    expect(res.newlyEarnedAchievements).toContain('face_melter');
    expect(res.newlyEarnedAchievements).toContain('guitar_hero');
    expect(res.newlyEarnedAchievements).toContain('untouchable');
    expect(res.newlyEarnedAchievements).toContain('thrash_legend');
    expect(res.totalLevelScore).toBeGreaterThan(8000);
  });

  it('edge-triggers attack and supports simultaneous mobile movement + attack', () => {
    const input = new InputManager();
    input.setVirtualButton('right', true);
    input.setVirtualButton('attack', true);

    const frame1 = input.poll();
    expect(frame1.right).toBe(true);
    expect(frame1.attackJustPressed).toBe(true);

    // Holding attack should NOT re-trigger attackJustPressed
    const frame2 = input.poll();
    expect(frame2.right).toBe(true);
    expect(frame2.attackJustPressed).toBe(false);
  });

  it('defines all 5 levels with distinct bosses and music tracks', () => {
    expect(LEVELS).toHaveLength(5);
    const bosses = new Set(LEVELS.map((l) => l.bossId));
    const tracks = new Set(LEVELS.map((l) => l.musicTrack));
    expect(bosses.size).toBe(5);
    expect(tracks.size).toBe(5);
  });
});
