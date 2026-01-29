
export type GameStatus = 'lobby' | 'question' | 'reveal' | 'ended';

export interface Question {
  id: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  timeLimit: number;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  totalTimeMs: number;
  answers: Record<number, {
    choiceIndex: number;
    answeredAt: number;
    isCorrect: boolean;
    points: number;
  }>;
}

export interface GameSession {
  pin: string;
  status: GameStatus;
  currentQuestionIndex: number;
  startedAt: number | null;
  questionEndsAt: number | null;
  questions: Question[];
  players: Record<string, Player>;
  hostKey: string;
}

export interface SyncMessage {
  type: 'STATE_UPDATE';
  payload: GameSession;
}
