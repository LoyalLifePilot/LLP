import { getSupabase } from '@/lib/supabase';
import { encryptJSON, decryptJSON } from './crypto';
import { ITEM_BY_ID } from './schema';
import type { ItemState, ItemValue } from './types';

/**
 * Persistence for the life profile. Sensitive items are encrypted here, on the
 * device, before any network call. The database only ever sees ciphertext for
 * those fields. Table: public.profile_items (see supabase/migrations).
 */
type Row = {
  item_id: string;
  value: ItemValue | null;
  value_enc: string | null;
  status: 'answered' | 'skipped';
  updated_at: string;
};

export async function loadProfile(userId: string): Promise<Record<string, ItemState>> {
  const { data, error } = await getSupabase()
    .from('profile_items')
    .select('item_id, value, value_enc, status, updated_at')
    .eq('user_id', userId);
  if (error) throw error;

  const out: Record<string, ItemState> = {};
  for (const row of (data ?? []) as Row[]) {
    let value: ItemValue = row.value ?? null;
    if (row.value_enc) {
      try {
        value = await decryptJSON<ItemValue>(row.value_enc);
      } catch {
        value = null; // undecryptable on this device (e.g. key changed) — user can re-enter
      }
    }
    out[row.item_id] = { value, status: row.status, updatedAt: row.updated_at };
  }
  return out;
}

export async function saveItem(
  userId: string,
  itemId: string,
  value: ItemValue,
  status: 'answered' | 'skipped'
): Promise<void> {
  const def = ITEM_BY_ID[itemId];
  if (!def) throw new Error(`Unknown profile item: ${itemId}`);

  const row: Record<string, unknown> = {
    user_id: userId,
    item_id: itemId,
    section: def.section,
    status,
    value: null,
    value_enc: null,
    updated_at: new Date().toISOString(),
  };
  if (status === 'answered') {
    if (def.sensitive) row.value_enc = await encryptJSON(value);
    else row.value = value;
  }

  const { error } = await getSupabase()
    .from('profile_items')
    .upsert(row, { onConflict: 'user_id,item_id' });
  if (error) throw error;
}
