import { create } from 'zustand';
import { loadHistory, askAdvisor, type ChatMessage } from './service';

interface AdvisorStore {
  messages: ChatMessage[];
  sending: boolean;
  error: string | null;
  loaded: boolean;
  load: (userId: string) => Promise<void>;
  send: (userId: string, text: string, profile: string) => Promise<void>;
  reset: () => void;
}

export const useAdvisor = create<AdvisorStore>((set, get) => ({
  messages: [],
  sending: false,
  error: null,
  loaded: false,

  load: async (userId) => {
    try {
      const messages = await loadHistory(userId);
      set({ messages, loaded: true });
    } catch (e) {
      set({ loaded: true, error: (e as Error).message });
    }
  },

  send: async (userId, text, profile) => {
    const clean = text.trim();
    if (!clean || get().sending) return;
    const now = new Date().toISOString();
    const optimistic: ChatMessage = { id: `tmp-${now}`, role: 'user', content: clean, createdAt: now };
    set({ messages: [...get().messages, optimistic], sending: true, error: null });
    try {
      const reply = await askAdvisor(userId, get().messages.slice(0, -1), clean, profile);
      set({
        messages: [...get().messages, { id: `r-${Date.now()}`, role: 'assistant', content: reply, createdAt: new Date().toISOString() }],
        sending: false,
      });
    } catch (e) {
      set({ sending: false, error: (e as Error).message });
    }
  },

  reset: () => set({ messages: [], sending: false, error: null, loaded: false }),
}));
