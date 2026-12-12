export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const ARENA_LEFT = 72;
export const ARENA_RIGHT = 1208;
export const GROUND_Y = 590;

export const GRAVITY = 2100;
export const JUMP_VELOCITY = -820;

export const PLAYER_MAX_HP = 100;
export const METAL_METER_MAX = 100;

export const SAFE_AREA_TOP = 14;
export const SAFE_AREA_BOTTOM = 16;
export const SAFE_AREA_SIDE = 18;

export const IS_DEV_MODE: boolean =
  typeof import.meta !== 'undefined' && Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);

export const SCENE_KEYS = {
  BOOT: 'BootScene',
  PRELOAD: 'PreloadScene',
  MAIN_MENU: 'MainMenuScene',
  HOW_TO_PLAY: 'HowToPlayScene',
  LEVEL_INTRO: 'LevelIntroScene',
  COMBAT: 'CombatScene',
  PAUSE: 'PauseScene',
  VICTORY: 'VictoryScene',
  DEFEAT: 'DefeatScene',
  FINAL_VICTORY: 'FinalVictoryScene',
  SETTINGS: 'SettingsScene',
  HIGH_SCORES: 'HighScoresScene',
} as const;
