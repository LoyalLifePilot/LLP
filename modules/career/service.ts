import { getSupabase } from '@/lib/supabase';
import { callEdgeFn } from '@/lib/api';
import { encryptText, decryptText } from '@/modules/profile/crypto';

export type DocKind = 'cv' | 'linkedin';

export interface Doc {
  kind: DocKind;
  content: string;
  updatedAt: string;
}

/** Load saved drafts for this user; content is decrypted on the device. */
export async function loadDocs(userId: string): Promise<Partial<Record<DocKind, Doc>>> {
  const { data, error } = await getSupabase()
    .from('documents')
    .select('kind, content_enc, updated_at')
    .eq('user_id', userId);
  if (error) throw error;
  const out: Partial<Record<DocKind, Doc>> = {};
  for (const row of data ?? []) {
    try {
      out[row.kind as DocKind] = {
        kind: row.kind as DocKind,
        content: await decryptText(row.content_enc),
        updatedAt: row.updated_at,
      };
    } catch {
      /* unreadable on this device; user can regenerate */
    }
  }
  return out;
}

/** Ask the advisor function to write a document from the profile summary. */
export async function generateDoc(kind: DocKind, profile: string): Promise<string> {
  const instruction =
    kind === 'cv' ? 'Write my CV now from my profile.' : 'Write my LinkedIn profile now from my profile.';
  const { reply } = await callEdgeFn<{ reply: string }>('llm-chat', {
    task: kind,
    messages: [{ role: 'user', content: instruction }],
    profile,
  });
  return reply;
}

/** Encrypt and save a draft (upsert by user + kind). */
export async function saveDoc(userId: string, kind: DocKind, content: string): Promise<Doc> {
  const updatedAt = new Date().toISOString();
  const { error } = await getSupabase()
    .from('documents')
    .upsert(
      { user_id: userId, kind, content_enc: await encryptText(content), updated_at: updatedAt },
      { onConflict: 'user_id,kind' }
    );
  if (error) throw error;
  return { kind, content, updatedAt };
}
