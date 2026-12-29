import { getSupabase } from '@/lib/supabase';
import { callEdgeFn } from '@/lib/api';
import { encryptText, decryptText } from '@/modules/profile/crypto';

export type ChatRole = 'user' | 'assistant';
export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
}

/** Load the most recent messages; content is decrypted on the device. */
export async function loadHistory(userId: string, limit = 60): Promise<ChatMessage[]> {
  const { data, error } = await getSupabase()
    .from('chat_messages')
    .select('id, role, content_enc, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  const rows = (data ?? []).reverse();
  const out: ChatMessage[] = [];
  for (const r of rows) {
    try {
      out.push({ id: r.id, role: r.role, content: await decryptText(r.content_enc), createdAt: r.created_at });
    } catch {
      /* skip unreadable */
    }
  }
  return out;
}

async function persist(userId: string, role: ChatRole, content: string): Promise<void> {
  const { error } = await getSupabase()
    .from('chat_messages')
    .insert({ user_id: userId, role, content_enc: await encryptText(content) });
  if (error) throw error;
}

/**
 * Sends a message to the advisor. The profile summary is passed so the
 * assistant remembers the user; the Gemini key stays inside the Edge Function.
 */
export async function askAdvisor(
  userId: string,
  history: ChatMessage[],
  userText: string,
  profile: string
): Promise<string> {
  const recent = [...history, { role: 'user' as const, content: userText }].slice(-20);
  const { reply } = await callEdgeFn<{ reply: string }>('llm-chat', {
    messages: recent.map((m) => ({ role: m.role, content: m.content })),
    profile,
  });
  await persist(userId, 'user', userText);
  await persist(userId, 'assistant', reply);
  return reply;
}
