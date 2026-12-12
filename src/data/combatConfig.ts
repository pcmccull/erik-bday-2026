export type AttackType = 'punch' | 'kick' | 'guitar_swing' | 'jump_attack';

export interface AttackSpec {
  type: AttackType;
  damage: number;
  startupMs: number;
  activeMs: number;
  recoveryMs: number;
  reachX: number;
  reachY: number;
  knockbackX: number;
  knockbackY: number;
  hitStunMs: number;
  hitStopMs: number;
  metalGain: number;
  critChance: number;
  causesKnockdown: boolean;
}

export const COMBAT_CONFIG = {
  playerMaxHp: 100,
  playerMoveSpeed: 330,
  playerRunSpeed: 430,
  dodgeSpeed: 560,
  dodgeDurationMs: 240,
  dodgeCooldownMs: 550,
  inputBufferMs: 180,
  comboWindowMs: 520,
  blockDamageMultiplier: 0.25, // 75% damage reduction on regular block
  perfectBlockWindowMs: 150,
  knockdownInvulnMs: 900,
  critMultiplier: 1.5,
  metalMeter: {
    max: 100,
    onHit: 9,
    onComboFinisherBonus: 8,
    onPerfectBlock: 18,
    onTakeDamage: 7,
    onBossPhaseClear: 25,
  },
  attacks: {
    punch: {
      type: 'punch',
      damage: 5,
      startupMs: 70,
      activeMs: 110,
      recoveryMs: 130,
      reachX: 98,
      reachY: 85,
      knockbackX: 110,
      knockbackY: 0,
      hitStunMs: 220,
      hitStopMs: 45,
      metalGain: 8,
      critChance: 0.08,
      causesKnockdown: false,
    },
    kick: {
      type: 'kick',
      damage: 8,
      startupMs: 95,
      activeMs: 120,
      recoveryMs: 160,
      reachX: 116,
      reachY: 95,
      knockbackX: 170,
      knockbackY: -40,
      hitStunMs: 280,
      hitStopMs: 65,
      metalGain: 10,
      critChance: 0.12,
      causesKnockdown: false,
    },
    guitar_swing: {
      type: 'guitar_swing',
      damage: 12,
      startupMs: 130,
      activeMs: 150,
      recoveryMs: 230,
      reachX: 142,
      reachY: 110,
      knockbackX: 390,
      knockbackY: -220,
      hitStunMs: 440,
      hitStopMs: 110,
      metalGain: 16,
      critChance: 0.18,
      causesKnockdown: true,
    },
    jump_attack: {
      type: 'jump_attack',
      damage: 10,
      startupMs: 60,
      activeMs: 200,
      recoveryMs: 140,
      reachX: 122,
      reachY: 100,
      knockbackX: 210,
      knockbackY: -60,
      hitStunMs: 320,
      hitStopMs: 80,
      metalGain: 12,
      critChance: 0.14,
      causesKnockdown: false,
    },
  } satisfies Record<AttackType, AttackSpec>,
} as const;
