import type { BossId } from './enemiesData';
import type { SpecialId } from './specialsData';

export type TrackId =
  | 'title'
  | 'level_1'
  | 'level_2'
  | 'level_3'
  | 'level_4'
  | 'level_5'
  | 'final_victory';

export interface LevelConfig {
  levelNumber: number; // 1..5
  title: string;
  subtitle: string;
  backgroundKey: string;
  musicTrack: TrackId;
  bossId: BossId;
  victoryMessage: string;
  unlockedSpecialAfterWin?: SpecialId;
  ambientTint: number;
  floorColor: number;
  floorLineColor: number;
  environmentType: 'alley' | 'city' | 'toxic' | 'fortress' | 'stage';
}

export const LEVELS: LevelConfig[] = [
  {
    levelNumber: 1,
    title: 'Killing Is My Business',
    subtitle: 'Underground Heavy Metal Club Back Alley',
    backgroundKey: 'bg_level1_alley',
    musicTrack: 'level_1',
    bossId: 'bouncer',
    victoryMessage: "YOU'RE ON THE GUEST LIST!",
    unlockedSpecialAfterWin: 'headbangers_fury',
    ambientTint: 0xff6633,
    floorColor: 0x1a1822,
    floorLineColor: 0xe63926,
    environmentType: 'alley',
  },
  {
    levelNumber: 2,
    title: 'Peace Sells',
    subtitle: 'Corrupt Corporate Downtown Ruins',
    backgroundKey: 'bg_level2_city',
    musicTrack: 'level_2',
    bossId: 'overlord',
    victoryMessage: 'HOSTILE TAKEOVER COMPLETE!',
    unlockedSpecialAfterWin: 'rust_in_peace',
    ambientTint: 0x4d79ff,
    floorColor: 0x161a26,
    floorLineColor: 0x6be6ff,
    environmentType: 'city',
  },
  {
    levelNumber: 3,
    title: 'Rust in Peace',
    subtitle: 'Abandoned Radioactive Industrial Facility',
    backgroundKey: 'bg_level3_toxic',
    musicTrack: 'level_3',
    bossId: 'reaper',
    victoryMessage: 'ABSOLUTELY TOXIC!',
    unlockedSpecialAfterWin: 'tornado_of_souls',
    ambientTint: 0x39d353,
    floorColor: 0x132018,
    floorLineColor: 0x39d353,
    environmentType: 'toxic',
  },
  {
    levelNumber: 4,
    title: 'Countdown to Extinction',
    subtitle: 'Underground Doomsday Fortress',
    backgroundKey: 'bg_level4_fortress',
    musicTrack: 'level_4',
    bossId: 'doomsday',
    victoryMessage: 'COUNTDOWN CANCELED!',
    unlockedSpecialAfterWin: 'holy_wars',
    ambientTint: 0xff7a1a,
    floorColor: 0x1b171b,
    floorLineColor: 0xff7a1a,
    environmentType: 'fortress',
  },
  {
    levelNumber: 5,
    title: 'The Final Shred',
    subtitle: 'Apocalyptic End-of-the-World Concert Stage',
    backgroundKey: 'bg_level5_stage',
    musicTrack: 'level_5',
    bossId: 'tyrant',
    victoryMessage: 'ERIK — UNDISPUTED GOD OF THRASH!',
    ambientTint: 0xff2244,
    floorColor: 0x170d16,
    floorLineColor: 0xffd147,
    environmentType: 'stage',
  },
];

export function getLevelConfig(levelNumber: number): LevelConfig {
  const index = Math.max(0, Math.min(LEVELS.length - 1, levelNumber - 1));
  return LEVELS[index];
}
