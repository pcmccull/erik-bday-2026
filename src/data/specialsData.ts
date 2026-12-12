export type SpecialId =
  | 'symphony_of_destruction'
  | 'headbangers_fury'
  | 'rust_in_peace'
  | 'tornado_of_souls'
  | 'holy_wars';

export interface SpecialAttackConfig {
  id: SpecialId;
  name: string;
  shortName: string;
  description: string;
  damage: number;
  range: number;
  knockbackX: number;
  knockbackY: number;
  stunMs: number;
  hitCount: number;
  unlockAfterLevel: number; // 0 = available from start
  isUltimate: boolean;
  primaryColor: number;
  secondaryColor: number;
}

export const SPECIAL_ATTACKS: Record<SpecialId, SpecialAttackConfig> = {
  symphony_of_destruction: {
    id: 'symphony_of_destruction',
    name: 'Symphony of Destruction',
    shortName: 'SYMPHONY',
    description: 'Massive guitar riff soundwave across the arena.',
    damage: 28,
    range: 480,
    knockbackX: 440,
    knockbackY: -220,
    stunMs: 550,
    hitCount: 1,
    unlockAfterLevel: 0,
    isUltimate: false,
    primaryColor: 0xff4422,
    secondaryColor: 0xffd147,
  },
  headbangers_fury: {
    id: 'headbangers_fury',
    name: "Headbanger's Fury",
    shortName: 'HEADBANGER',
    description: 'Flaming dash with a rapid flurry of devastating headbutts.',
    damage: 32,
    range: 340,
    knockbackX: 380,
    knockbackY: -180,
    stunMs: 650,
    hitCount: 4,
    unlockAfterLevel: 1,
    isUltimate: false,
    primaryColor: 0xff7a1a,
    secondaryColor: 0xff2200,
  },
  rust_in_peace: {
    id: 'rust_in_peace',
    name: 'Rust in Peace',
    shortName: 'RUST IN PEACE',
    description: 'Guitar slam unleashing toxic green lightning and stun.',
    damage: 35,
    range: 380,
    knockbackX: 320,
    knockbackY: -160,
    stunMs: 1300,
    hitCount: 2,
    unlockAfterLevel: 2,
    isUltimate: false,
    primaryColor: 0x39d353,
    secondaryColor: 0xa8ff5c,
  },
  tornado_of_souls: {
    id: 'tornado_of_souls',
    name: 'Tornado of Souls',
    shortName: 'TORNADO',
    description: 'Spinning guitar whirlwind launching foes skyward.',
    damage: 40,
    range: 300,
    knockbackX: 340,
    knockbackY: -540,
    stunMs: 800,
    hitCount: 5,
    unlockAfterLevel: 3,
    isUltimate: false,
    primaryColor: 0x6be6ff,
    secondaryColor: 0xb84dff,
  },
  holy_wars: {
    id: 'holy_wars',
    name: 'Holy Wars',
    shortName: 'HOLY WARS',
    description: 'Ultimate solo summoning lightning & apocalyptic blast.',
    damage: 50,
    range: 620,
    knockbackX: 520,
    knockbackY: -360,
    stunMs: 1100,
    hitCount: 3,
    unlockAfterLevel: 4,
    isUltimate: true,
    primaryColor: 0xffd147,
    secondaryColor: 0xff2e2e,
  },
};

export const SPECIAL_ORDER: SpecialId[] = [
  'symphony_of_destruction',
  'headbangers_fury',
  'rust_in_peace',
  'tornado_of_souls',
  'holy_wars',
];
