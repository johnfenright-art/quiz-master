
import { GameSession, Question } from './types';

export const PRIMARY_COLOR = '#7b189f';

export const INITIAL_QUESTIONS: Question[] = Array.from({ length: 10 }, (_, i) => ({
  id: `q-${i}`,
  text: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  timeLimit: 20
}));

export const createEmptySession = (pin: string, hostKey: string): GameSession => ({
  pin,
  status: 'lobby',
  currentQuestionIndex: -1,
  startedAt: null,
  questionEndsAt: null,
  questions: [],
  players: {},
  hostKey
});

// Firebase Config Placeholder - User can update this
export const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT.firebaseio.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
