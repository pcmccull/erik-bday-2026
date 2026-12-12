export type DifficultyId = 'rock_fan' | 'metalhead' | 'thrash_legend';

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  description: string;
  enemyHpMultiplier: number;
  enemyDamageMultiplier: number;
  enemySpeedMultiplier: number;
  enemyAggression: number; // 0.0 to 1.0
  enemyReactionMs: number;
  enemyRecoveryMultiplier: number;
  scoreMultiplier: number;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  rock_fan: {
    id: 'rock_fan',
    label: 'Rock Fan',
    description: 'Forgiving combat for casual players',
    enemyHpMultiplier: 0.85,
    enemyDamageMultiplier: 0.75,
    enemySpeedMultiplier: 0.88,
    enemyAggression: 0.45,
    enemyReactionMs: 420,
    enemyRecoveryMultiplier: 1.25,
    scoreMultiplier: 0.85,
  },
  metalhead: {
    id: 'metalhead',
    label: 'Metalhead',
    description: 'Balanced default thrash experience',
    enemyHpMultiplier: 1.0,
    enemyDamageMultiplier: 1.0,
    enemySpeedMultiplier: 1.0,
    enemyAggression: 0.68,
    enemyReactionMs: 280,
    enemyRecoveryMultiplier: 1.0,
    scoreMultiplier: 1.0,
  },
  thrash_legend: {
    id: 'thrash_legend',
    label: 'Thrash Legend',
    description: 'Faster and more challenging opponents',
    enemyHpMultiplier: 1.22,
    enemyDamageMultiplier: 1.28,
    enemySpeedMultiplier: 1.15,
    enemyAggression: 0.88,
    enemyReactionMs: 170,
    enemyRecoveryMultiplier: 0.8,
    scoreMultiplier: 1.5,
  },
};

export const DIFFICULTY_ORDER: DifficultyId[] = ['rock_fan', 'metalhead', 'thrash_legend'];
