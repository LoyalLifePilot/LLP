import { create } from 'zustand';
import { bus } from '@/modules/core/events';
import { loadProfile, saveItem } from './repository';
import { ITEMS, MANDATORY_IDS } from './schema';
import type { ItemState, ItemValue } from './types';

interface ProfileStore {
  userId: string | null;
  items: Record<string, ItemState>;
  loaded: boolean;
  loading: boolean;
  error: string | null;
  load: (userId: string) => Promise<void>;
  reset: () => void;
  setItem: (id: string, value: ItemValue, status?: 'answered' | 'skipped') => Promise<void>;
  clearItem: (id: string) => Promise<void>;
}

export const useProfile = create<ProfileStore>((set, get) => ({
  userId: null,
  items: {},
  loaded: false,
  loading: false,
  error: null,

  load: async (userId) => {
    set({ loading: true, error: null, userId });
    try {
      const items = await loadProfile(userId);
      set({ items, loaded: true, loading: false });
    } catch (e) {
      set({ loading: false, error: (e as Error).message });
    }
  },

  reset: () => set({ userId: null, items: {}, loaded: false, error: null }),

  setItem: async (id, value, status = 'answered') => {
    const uid = get().userId;
    if (!uid) throw new Error('Not signed in');
    const prev = get().items[id];
    const next: ItemState = { value, status, updatedAt: new Date().toISOString() };
    // Optimistic update so the UI feels instant.
    set({ items: { ...get().items, [id]: next } });
    try {
      await saveItem(uid, id, value, status);
      bus.emit('profile.updated', { id, status });
    } catch (e) {
      set({ items: { ...get().items, [id]: prev ?? { value: null, status: 'skipped' } } });
      throw e;
    }
  },

  clearItem: async (id) => {
    await get().setItem(id, null, 'skipped');
  },
}));

/** Helpers used by onboarding, dashboard and the advisor. */
export function isAnswered(items: Record<string, ItemState>, id: string): boolean {
  const s = items[id];
  if (!s || s.status !== 'answered' || s.value == null) return false;
  if (Array.isArray(s.value)) return s.value.length > 0;
  return String(s.value).trim().length > 0;
}

export function completionStats(items: Record<string, ItemState>) {
  const mandatoryDone = MANDATORY_IDS.filter((id) => isAnswered(items, id)).length;
  const answered = ITEMS.filter((i) => isAnswered(items, i.id)).length;
  return {
    total: ITEMS.length,
    answered,
    mandatoryTotal: MANDATORY_IDS.length,
    mandatoryDone,
    complete: mandatoryDone === MANDATORY_IDS.length,
    percent: Math.round((answered / ITEMS.length) * 100),
  };
}

/** Plain-text summary of the profile sent to the advisor so it "remembers" the user. */
export function profileSummary(items: Record<string, ItemState>): string {
  const lines: string[] = [];
  let section = '';
  for (const def of ITEMS) {
    if (!isAnswered(items, def.id)) continue;
    const s = items[def.id];
    if (def.section !== section) {
      section = def.section;
      lines.push(`\n## ${section}`);
    }
    const v = Array.isArray(s.value) ? s.value.join('; ') : String(s.value);
    lines.push(`- ${def.title}: ${v}`);
  }
  return lines.join('\n').trim();
}
