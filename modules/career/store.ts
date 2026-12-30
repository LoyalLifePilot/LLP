import { create } from 'zustand';
import { loadDocs, generateDoc, saveDoc, type Doc, type DocKind } from './service';

interface CareerStore {
  userId: string | null;
  docs: Partial<Record<DocKind, Doc>>;
  loaded: boolean;
  busy: DocKind | null;
  error: string | null;
  load: (userId: string) => Promise<void>;
  create: (userId: string, kind: DocKind, profile: string) => Promise<void>;
  reset: () => void;
}

export const useCareer = create<CareerStore>((set, get) => ({
  userId: null,
  docs: {},
  loaded: false,
  busy: null,
  error: null,

  load: async (userId) => {
    set({ userId, error: null });
    try {
      set({ docs: await loadDocs(userId), loaded: true });
    } catch (e) {
      set({ loaded: true, error: (e as Error).message });
    }
  },

  create: async (userId, kind, profile) => {
    set({ busy: kind, error: null });
    try {
      const text = await generateDoc(kind, profile);
      const doc = await saveDoc(userId, kind, text);
      set({ docs: { ...get().docs, [kind]: doc } });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ busy: null });
    }
  },

  reset: () => set({ userId: null, docs: {}, loaded: false, busy: null, error: null }),
}));
