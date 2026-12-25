import type { PlayerRecord, SavedGameState, StageId, StageProgress } from '../types';

const STORAGE_KEY = 'treasure_hunt_island_save_v1';
const SAVE_VERSION = 1;

export function createInitialStages(): Record<StageId, StageProgress> {
  return {
    jungle: {
      unlocked: true,
      completed: false,
      hasKey: false,
      bestScore: 0,
      bestTimeSec: null,
      stars: 0,
      attempts: 0,
    },
    lagoon: {
      unlocked: false,
      completed: false,
      hasKey: false,
      bestScore: 0,
      bestTimeSec: null,
      stars: 0,
      attempts: 0,
    },
    cave: {
      unlocked: false,
      completed: false,
      hasKey: false,
      bestScore: 0,
      bestTimeSec: null,
      stars: 0,
      attempts: 0,
    },
    ruins: {
      unlocked: false,
      completed: false,
      hasKey: false,
      bestScore: 0,
      bestTimeSec: null,
      stars: 0,
      attempts: 0,
    },
    vault: {
      unlocked: false,
      completed: false,
      hasKey: false,
      bestScore: 0,
      bestTimeSec: null,
      stars: 0,
      attempts: 0,
    },
  };
}

export function createFreshState(
  existingPlayerName = '',
  existingRecords: PlayerRecord[] = [],
  soundEnabled = true
): SavedGameState {
  return {
    version: SAVE_VERSION,
    playerName: existingPlayerName,
    score: 0,
    coins: 50, // Starting coins so players can test hint/50-50 mechanics early
    elapsedSec: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    streak: 0,
    maxStreak: 0,
    hintsUsed: 0,
    stages: createInitialStages(),
    chestUnlocked: false,
    soundEnabled,
    records: existingRecords,
    lastPlayedAt: null,
  };
}

export function loadSavedState(): SavedGameState {
  if (typeof window === 'undefined') {
    return createFreshState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState();
    const parsed = JSON.parse(raw) as Partial<SavedGameState>;
    if (!parsed || typeof parsed !== 'object') return createFreshState();

    const base = createFreshState(
      typeof parsed.playerName === 'string' ? parsed.playerName : '',
      Array.isArray(parsed.records) ? parsed.records.slice(0, 10) : [],
      typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true
    );

    const stageIds: StageId[] = ['jungle', 'lagoon', 'cave', 'ruins', 'vault'];
    const mergedStages = { ...base.stages };
    if (parsed.stages && typeof parsed.stages === 'object') {
      for (const id of stageIds) {
        const s = parsed.stages[id];
        if (s && typeof s === 'object') {
          mergedStages[id] = {
            unlocked: id === 'jungle' ? true : Boolean(s.unlocked),
            completed: Boolean(s.completed),
            hasKey: Boolean(s.hasKey),
            bestScore: typeof s.bestScore === 'number' ? s.bestScore : 0,
            bestTimeSec: typeof s.bestTimeSec === 'number' ? s.bestTimeSec : null,
            stars: typeof s.stars === 'number' ? Math.min(3, Math.max(0, s.stars)) : 0,
            attempts: typeof s.attempts === 'number' ? s.attempts : 0,
          };
        }
      }
    }

    return {
      ...base,
      score: typeof parsed.score === 'number' ? parsed.score : 0,
      coins: typeof parsed.coins === 'number' ? parsed.coins : 50,
      elapsedSec: typeof parsed.elapsedSec === 'number' ? parsed.elapsedSec : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      maxStreak: typeof parsed.maxStreak === 'number' ? parsed.maxStreak : 0,
      hintsUsed: typeof parsed.hintsUsed === 'number' ? parsed.hintsUsed : 0,
      stages: mergedStages,
      chestUnlocked: Boolean(parsed.chestUnlocked),
      lastPlayedAt: typeof parsed.lastPlayedAt === 'string' ? parsed.lastPlayedAt : null,
    };
  } catch {
    return createFreshState();
  }
}

export function saveGameState(state: SavedGameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getRankTitle(score: number, accuracy: number): string {
  if (score >= 1650 && accuracy >= 90) return 'จอมปราชญ์นักล่าสมบัติ';
  if (score >= 1300) return 'กัปตันผู้พิชิตเกาะ';
  if (score >= 950) return 'นักผจญภัยมือทอง';
  if (score >= 650) return 'นักสำรวจผู้กล้าหาญ';
  return 'ผู้ช่วยนักล่าสมบัติ';
}
