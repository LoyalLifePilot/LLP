import { getSupabase } from './supabase';
import { config } from './config';

/**
 * Calls a Supabase Edge Function with the current user's JWT attached.
 * The Edge Function is where secrets (Gemini key, Google client secret) live,
 * so the client never sees them. Returns the parsed JSON body.
 *
 * Falls back gracefully: if there is no session yet, it still sends the request
 * (the function may allow anonymous calls) but most functions require auth.
 */
export async function callEdgeFn<T = unknown>(name: string, body?: unknown): Promise<T> {
  if (!config.edgeFunctionBase) {
    throw new Error('Edge functions are not configured (missing Supabase URL).');
  }
  const supabase = getSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`;

  const res = await fetch(`${config.edgeFunctionBase}/${name}`, {
    method: 'POST',
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json: any = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }
  }

  if (!res.ok) {
    const message = json?.error || json?.message || text || `HTTP ${res.status}`;
    throw new Error(`[${name}] ${message}`);
  }
  return json as T;
}
