import type { DifficultyId } from '../data/difficultyData';
import type { AchievementId } from '../data/scoringData';
import type { SpecialId } from '../data/specialsData';

export interface GameSettings {
  difficulty: DifficultyId;
  musicVolume: number;
  sfxVolume: number;
  reducedShake: boolean;
  reducedFlash: boolean;
  reducedMotion: boolean;
  touchControlsMode: 'auto' | 'always' | 'off';
}

export interface HighScoreEntry {
  score: number;
  difficulty: DifficultyId;
  levelsCleared: number;
  dateIso: string;
}

export interface CampaignSave {
  currentLevel: number; // 1..5
  totalScore: number;
  totalElapsedMs: number;
  totalDamageTaken: number;
  bestCombo: number;
  unlockedSpecials: SpecialId[];
  selectedSpecial: SpecialId;
  difficulty: DifficultyId;
}

export interface PersistentSaveData {
  settings: GameSettings;
  campaign: CampaignSave | null;
  highScores: HighScoreEntry[];
  achievements: AchievementId[];
}

const STORAGE_KEY = 'erik_symphony_destruction_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  difficulty: 'metalhead',
  musicVolume: 0.7,
  sfxVolume: 0.85,
  reducedShake: false,
  reducedFlash: false,
  reducedMotion: false,
  touchControlsMode: 'auto',
};

export function createNewCampaign(difficulty: DifficultyId): CampaignSave {
  return {
    currentLevel: 1,
    totalScore: 0,
    totalElapsedMs: 0,
    totalDamageTaken: 0,
    bestCombo: 0,
    unlockedSpecials: ['symphony_of_destruction'],
    selectedSpecial: 'symphony_of_destruction',
    difficulty,
  };
}

export class StorageManager {
  private storage: Storage | null;

  constructor(storage?: Storage) {
    if (storage) {
      this.storage = storage;
    } else if (typeof window !== 'undefined' && window.localStorage) {
      this.storage = window.localStorage;
    } else {
      this.storage = null;
    }
  }

  public load(): PersistentSaveData {
    const fallback: PersistentSaveData = {
      settings: { ...DEFAULT_SETTINGS },
      campaign: null,
      highScores: [],
      achievements: [],
    };
    if (!this.storage) return fallback;

    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<PersistentSaveData>;
      return {
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        campaign: parsed.campaign ?? null,
        highScores: Array.isArray(parsed.highScores) ? parsed.highScores : [],
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      };
    } catch {
      return fallback;
    }
  }

  public save(data: PersistentSaveData): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }

  public updateSettings(partial: Partial<GameSettings>): PersistentSaveData {
    const data = this.load();
    data.settings = { ...data.settings, ...partial };
    this.save(data);
    return data;
  }

  public saveCampaign(campaign: CampaignSave | null): PersistentSaveData {
    const data = this.load();
    data.campaign = campaign;
    this.save(data);
    return data;
  }

  public recordHighScore(entry: HighScoreEntry): PersistentSaveData {
    const data = this.load();
    data.highScores = [...data.highScores, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    this.save(data);
    return data;
  }

  public unlockAchievements(ids: AchievementId[]): PersistentSaveData {
    if (ids.length === 0) return this.load();
    const data = this.load();
    const merged = new Set<AchievementId>([...data.achievements, ...ids]);
    data.achievements = Array.from(merged);
    this.save(data);
    return data;
  }

  public clearAll(): void {
    if (!this.storage) return;
    this.storage.removeItem(STORAGE_KEY);
  }
}
