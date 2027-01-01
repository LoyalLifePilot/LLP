import { create } from 'zustand';
import { checkForUpdate, type UpdateInfo } from './service';

interface UpdateStore {
  update: UpdateInfo | null;
  check: () => Promise<void>;
}

export const useUpdates = create<UpdateStore>((set) => ({
  update: null,
  check: async () => {
    try {
      set({ update: await checkForUpdate() });
    } catch {
      // A failed check is silent: it must never block the app.
      set({ update: null });
    }
  },
}));
