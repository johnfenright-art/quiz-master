
import { GameSession, SyncMessage } from '../types';

/**
 * SyncService handles real-time state synchronization.
 * It uses BroadcastChannel and LocalStorage for "Local Fallback" mode.
 * Real Firebase logic can be integrated here if FIREBASE_CONFIG is valid.
 */
class SyncService {
  private channel: BroadcastChannel;
  private storageKeyPrefix = 'quizmaster_session_';
  private onUpdateCallback: ((state: GameSession) => void) | null = null;

  constructor() {
    this.channel = new BroadcastChannel('quizmaster_live_sync');
    this.channel.onmessage = (event: MessageEvent<SyncMessage>) => {
      if (event.data.type === 'STATE_UPDATE' && this.onUpdateCallback) {
        this.onUpdateCallback(event.data.payload);
      }
    };
  }

  public subscribe(pin: string, callback: (state: GameSession) => void) {
    this.onUpdateCallback = callback;
    const localState = this.getLocalState(pin);
    if (localState) {
      callback(localState);
    }
    
    // In a real Firebase app, you would use onValue() here
  }

  public async updateState(state: GameSession) {
    // 1. Persist to LocalStorage
    localStorage.setItem(this.storageKeyPrefix + state.pin, JSON.stringify(state));
    
    // 2. Notify other tabs via BroadcastChannel
    this.channel.postMessage({
      type: 'STATE_UPDATE',
      payload: state
    });

    // Note: To support multiple devices truly, Firebase Realtime Database is needed.
    // This logic ensures that if someone opens two tabs locally, it works perfectly.
  }

  public getLocalState(pin: string): GameSession | null {
    const raw = localStorage.getItem(this.storageKeyPrefix + pin);
    return raw ? JSON.parse(raw) : null;
  }

  public clearSession(pin: string) {
    localStorage.removeItem(this.storageKeyPrefix + pin);
  }
}

export const syncService = new SyncService();
