import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Lightweight async key/value cache used for non-sensitive local state
 * (UI preferences, last-synced timestamps, offline drafts, etc.).
 *
 * Sensitive data must NEVER be written here — use lib/secure-store.ts and
 * modules/profile/crypto.ts instead.
 */
export const storage = {
  async getString(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async setString(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  },
  async getJSON<T>(key: string): Promise<T | null> {
    const raw = await this.getString(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  async setJSON(key: string, value: unknown): Promise<void> {
    try {
      await this.setString(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const STORAGE_KEYS = {
  onboardingDraft: 'llp.onboarding.draft',
  tasksCache: 'llp.tasks.cache',
  conversationCache: 'llp.conversation.cache',
  theme: 'llp.theme',
  lastSync: 'llp.lastSync',
} as const;
