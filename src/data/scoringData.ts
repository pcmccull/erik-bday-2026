export type AchievementId =
  | 'perfect_victory'
  | 'face_melter'
  | 'guitar_hero'
  | 'untouchable'
  | 'thrash_legend';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  bonusPoints: number;
}

export const SCORING_CONFIG = {
  perHitBase: 50,
  comboLengthBonus: 35,
  perfectBlockPoints: 150,
  specialAttackPoints: 300,
  opponentDefeatBase: 1000,
  remainingHpMultiplier: 15,
  targetParSeconds: 75,
  speedBonusPerSecondUnderPar: 20,
} as const;

export const ACHIEVEMENTS: Record<AchievementId, AchievementDefinition> = {
  perfect_victory: {
    id: 'perfect_victory',
    title: 'Perfect Victory',
    description: 'Win a fight without taking any damage.',
    bonusPoints: 1500,
  },
  face_melter: {
    id: 'face_melter',
    title: 'Face Melter',
    description: 'Land a combo of 6 or more hits.',
    bonusPoints: 750,
  },
  guitar_hero: {
    id: 'guitar_hero',
    title: 'Guitar Hero',
    description: 'Finish an opponent using a Special Attack.',
    bonusPoints: 600,
  },
  untouchable: {
    id: 'untouchable',
    title: 'Untouchable',
    description: 'Land 3 consecutive blocks or perfect blocks.',
    bonusPoints: 700,
  },
  thrash_legend: {
    id: 'thrash_legend',
    title: 'Thrash Legend',
    description: 'Defeat the Metal Tyrant on Thrash Legend difficulty.',
    bonusPoints: 3000,
  },
};

export const PERFORMANCE_CALLOUTS = [
  { minCombo: 2, text: 'NICE RIFF!', color: '#ffd147' },
  { minCombo: 4, text: 'THRASH COMBO!', color: '#ff7a1a' },
  { minCombo: 6, text: 'FACE MELTER!', color: '#ff3b30' },
  { minCombo: 8, text: 'ABSOLUTELY METAL!', color: '#39d353' },
  { minCombo: 10, text: 'TOTAL DESTRUCTION!', color: '#6be6ff' },
  { minCombo: 12, text: 'LEGENDARY SHRED!', color: '#ff44ff' },
] as const;
