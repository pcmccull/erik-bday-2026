import { DIFFICULTIES, type DifficultyId } from '../data/difficultyData';
import { ACHIEVEMENTS, SCORING_CONFIG, type AchievementId } from '../data/scoringData';
import type { CombatStats } from './CombatEngine';

export interface LevelScoreBreakdown {
  baseDefeatPoints: number;
  hitPoints: number;
  comboPoints: number;
  perfectBlockPoints: number;
  specialPoints: number;
  healthBonus: number;
  speedBonus: number;
  achievementBonus: number;
  difficultyMultiplier: number;
  totalLevelScore: number;
  newlyEarnedAchievements: AchievementId[];
}

export function calculateLevelScore(params: {
  stats: CombatStats;
  remainingHp: number;
  difficulty: DifficultyId;
  levelNumber: number;
}): LevelScoreBreakdown {
  const { stats, remainingHp, difficulty, levelNumber } = params;
  const diffMult = DIFFICULTIES[difficulty].scoreMultiplier;

  const baseDefeatPoints = SCORING_CONFIG.opponentDefeatBase;
  const hitPoints = stats.hitsLanded * SCORING_CONFIG.perHitBase;
  const comboPoints = stats.maxCombo * SCORING_CONFIG.comboLengthBonus;
  const perfectBlockPoints = stats.perfectBlocks * SCORING_CONFIG.perfectBlockPoints;
  const specialPoints = stats.specialsUsed * SCORING_CONFIG.specialAttackPoints;
  const healthBonus = Math.max(0, remainingHp) * SCORING_CONFIG.remainingHpMultiplier;

  const elapsedSec = Math.floor(stats.elapsedMs / 1000);
  const secondsUnderPar = Math.max(0, SCORING_CONFIG.targetParSeconds - elapsedSec);
  const speedBonus = secondsUnderPar * SCORING_CONFIG.speedBonusPerSecondUnderPar;

  const earned: AchievementId[] = [];
  if (stats.damageTaken === 0) earned.push('perfect_victory');
  if (stats.maxCombo >= 6) earned.push('face_melter');
  if (stats.finishedWithSpecial) earned.push('guitar_hero');
  if (stats.maxConsecutiveBlocks >= 3) earned.push('untouchable');
  if (levelNumber === 5 && difficulty === 'thrash_legend') earned.push('thrash_legend');

  const achievementBonus = earned.reduce(
    (sum, id) => sum + ACHIEVEMENTS[id].bonusPoints,
    0
  );

  const rawTotal =
    baseDefeatPoints +
    hitPoints +
    comboPoints +
    perfectBlockPoints +
    specialPoints +
    healthBonus +
    speedBonus +
    achievementBonus;

  return {
    baseDefeatPoints,
    hitPoints,
    comboPoints,
    perfectBlockPoints,
    specialPoints,
    healthBonus,
    speedBonus,
    achievementBonus,
    difficultyMultiplier: diffMult,
    totalLevelScore: Math.round(rawTotal * diffMult),
    newlyEarnedAchievements: earned,
  };
}
