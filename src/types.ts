export type ScreenView = 'START' | 'MAP' | 'QUIZ' | 'VAULT' | 'VICTORY';

export type StageId = 'jungle' | 'lagoon' | 'cave' | 'ruins' | 'vault';

export interface QuestionItem {
  id: string;
  stageId: StageId;
  category: string;
  prompt: string;
  choices: [string, string, string, string];
  correctIndex: number;
  hint1: string;
  hint2: string;
  explanation: string;
  difficulty: 1 | 2 | 3;
}

export interface ShuffledQuestion {
  id: string;
  category: string;
  prompt: string;
  choices: { text: string; isCorrect: boolean }[];
  hint1: string;
  hint2: string;
  explanation: string;
  difficulty: 1 | 2 | 3;
}

export interface StageConfig {
  id: StageId;
  order: number;
  name: string;
  subtitle: string;
  lore: string;
  image: string;
  keyName: string;
  keyColor: string;
  accentHex: string;
  mapX: number; // percentage on 16:9 map
  mapY: number; // percentage on 16:9 map
  questionCount: number;
  coinReward: number;
  difficultyLabel: string;
  isVault?: boolean;
}

export interface StageProgress {
  unlocked: boolean;
  completed: boolean;
  hasKey: boolean;
  bestScore: number;
  bestTimeSec: number | null;
  stars: number; // 0..3
  attempts: number;
}

export interface PlayerRecord {
  id: string;
  playerName: string;
  totalScore: number;
  totalTimeSec: number;
  coins: number;
  accuracy: number;
  rankTitle: string;
  completedAt: string;
}

export interface SavedGameState {
  version: number;
  playerName: string;
  score: number;
  coins: number;
  elapsedSec: number;
  totalAnswered: number;
  totalCorrect: number;
  streak: number;
  maxStreak: number;
  hintsUsed: number;
  stages: Record<StageId, StageProgress>;
  chestUnlocked: boolean;
  soundEnabled: boolean;
  records: PlayerRecord[];
  lastPlayedAt: string | null;
}

export interface FloatingPopup {
  id: number;
  text: string;
  tone: 'gold' | 'green' | 'blue' | 'red';
  x: number;
  y: number;
}
