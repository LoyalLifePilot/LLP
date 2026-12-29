// Supabase Edge Function: profile-aware advisor reply using Google Gemini.
// The Gemini API key is read from a Supabase secret and never reaches the app.
// Deploy: see SETUP.md (supabase functions deploy llm-chat).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SYSTEM = `You are LLP, the Loyal Life Pilot: a calm, premium personal and professional life advisor.
You know the user's profile (provided below). Use it naturally; never recite it back unless asked.
Be concise, warm and practical. Give 2-5 clear next steps when advising. Hide complexity.
If something is outside what you know, say so briefly and offer a simple way forward.
Never invent facts about the user that are not in the profile.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') ?? '';
    const supa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: auth } },
    });
    const { data: userData, error: userErr } = await supa.auth.getUser();
    if (userErr || !userData.user) return json({ error: 'Please sign in again.' }, 401);

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) return json({ error: 'Advisor is not configured yet (missing GEMINI_API_KEY).' }, 500);
    const model = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.0-flash';

    const body = await req.json();
    const messages: { role: string; content: string }[] = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
    const profile: string = typeof body.profile === 'string' ? body.profile.slice(0, 12000) : '';

    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content).slice(0, 4000) }],
    }));

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: `${SYSTEM}\n\nUSER PROFILE:\n${profile || '(not provided yet)'}` }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 700 },
        }),
      },
    );
    const out = await res.json();
    if (!res.ok) {
      const msg = out?.error?.message ?? 'The advisor is busy. Please try again in a moment.';
      return json({ error: msg }, res.status === 429 ? 429 : 502);
    }
    const reply: string =
      out?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('').trim() ||
      'I could not come up with an answer just now. Could you rephrase that?';
    return json({ reply });
  } catch (e) {
    return json({ error: `Unexpected error: ${(e as Error).message}` }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}
