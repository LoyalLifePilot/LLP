import { create } from 'zustand';
import * as Speech from 'expo-speech';
import { loadInbox, markRead, type AgentMessage } from './service';

interface InboxStore {
  userId: string | null;
  messages: AgentMessage[];
  error: string | null;
  notice: string | null;
  load: (userId: string) => Promise<void>;
  read: (ids: string[]) => Promise<void>;
  reset: () => void;
}

let spokenIds = new Set<string>();

export const useInbox = create<InboxStore>((set, get) => ({
  userId: null,
  messages: [],
  error: null,
  notice: null,

  load: async (userId) => {
    set({ userId });
    try {
      const messages = await loadInbox(userId);
      set({ messages, error: null });
      // Read urgent unread messages aloud once per message.
      const urgent = messages.filter((m) => m.needs_owner && !m.read_at && !spokenIds.has(m.id));
      for (const m of urgent.slice(0, 2)) {
        spokenIds.add(m.id);
        Speech.speak(m.body, { language: 'en-IN', rate: 0.95 });
      }
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  read: async (ids) => {
    const uid = get().userId;
    if (!uid || !ids.length) return;
    await markRead(uid, ids);
    const now = new Date().toISOString();
    set({ messages: get().messages.map((m) => (ids.includes(m.id) ? { ...m, read_at: now } : m)) });
  },

  reset: () => {
    spokenIds = new Set();
    set({ userId: null, messages: [], error: null, notice: null });
  },
}));

export const unreadCount = (messages: AgentMessage[]) => messages.filter((m) => !m.read_at).length;
