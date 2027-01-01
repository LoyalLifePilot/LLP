// Supabase Edge Function: profile-aware advisor reply using Google Gemini.
// The Gemini API key is read from a Supabase secret and never reaches the app.
// Deploy: see SETUP.md (supabase functions deploy llm-chat).
// No heavy library: the sign-in check is a single small request (keeps the free tier fast and reliable).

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

/** Extra instructions for document tasks. The app picks the task; the user never types it. */
const TASKS: Record<string, { system: string; max: number; temp: number }> = {
  cv: {
    max: 2500,
    temp: 0.45,
    system: `You write a modern, ATS-friendly professional CV from the user's profile. Current best practice: one clear page per 10 years of experience at most, plain layout, no photo, no age, no marital status, no religion. Output clean Markdown with these sections, in order: Name and contact (only what the profile has), Headline (a role title plus 2-3 key skills), Summary (3 lines, specific to the user), Core skills (grouped, keywords a recruiter would search), Experience (most recent first; each bullet starts with a strong action verb and shows a result, using numbers only when the profile gives them), Projects, Education, Certifications, Languages. Leave out any section with no data. Never invent employers, dates, degrees, tools or numbers. End with a line under "Missing details to strengthen this CV" listing up to 3 things the user could add.`,
  },
  linkedin: {
    max: 1800,
    temp: 0.6,
    system: `You write a modern LinkedIn profile from the user's profile, using current best practice: search-friendly keywords, a first-person voice, and proof over claims. Output Markdown with these sections: Headline (max 220 characters, role plus the 2-3 strongest keywords from the profile), About (first person, 3 short paragraphs: who you are, what you have done with results, what you are looking for next; warm and specific, no buzzwords like "passionate guru"), Experience highlights (3-5 bullets, each with an action and a result when the profile has one), Skills (top 10, comma separated, most relevant first), Featured ideas (2-3 items the user could pin: a project, a certificate, or a post). Do not invent facts. End with one line under "Next step" suggesting one post or profile update for this week.`,
  },
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') ?? '';
    const who = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, {
      headers: { Authorization: auth, apikey: Deno.env.get('SUPABASE_ANON_KEY') ?? '' },
    });
    if (!who.ok) return json({ error: 'Please sign in again.' }, 401);

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) return json({ error: 'Advisor is not configured yet (missing GEMINI_API_KEY).' }, 500);
    const model = Deno.env.get('GEMINI_MODEL') ?? 'gemini-3.8-flash';

    const body = await req.json();
    const messages: { role: string; content: string }[] = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
    const profile: string = typeof body.profile === 'string' ? body.profile.slice(0, 12000) : '';

    const task = typeof body.task === 'string' && TASKS[body.task] ? TASKS[body.task] : null;
    const system = task ? task.system : SYSTEM;

    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content).slice(0, 4000) }],
    }));

    // Try the main model, then a backup free model if the first is busy or slow.
    const models = [model, 'gemini-3.6-flash'].filter((m, i, a) => a.indexOf(m) === i);
    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: `${system}\n\nUSER PROFILE:\n${profile || '(not provided yet)'}` }] },
      contents,
      generationConfig: {
        temperature: task ? task.temp : 0.7,
        maxOutputTokens: task ? task.max : 700,
        thinkingConfig: { thinkingLevel: 'low' },
      },
    });

    let out: any = null;
    let lastError = 'The AI is busy right now. Please try again in a minute.';
    let lastStatus = 503;
    for (const m of models) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 40000);
      try {
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`,
          { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' }, body: payload },
        );
        clearTimeout(timer);
        const data = await r.json().catch(() => null);
        if (r.ok) {
          out = data;
          break;
        }
        lastStatus = r.status === 429 ? 429 : 503;
        lastError = data?.error?.message ?? lastError;
        // Only retry on busy/overloaded/rate-limited responses; other errors are final.
        if (![429, 500, 502, 503, 504].includes(r.status)) return json({ error: lastError }, 502);
      } catch (e) {
        clearTimeout(timer);
        lastError = (e as Error).name === 'AbortError'
          ? 'The writer took too long. Please tap the button again.'
          : 'Could not reach the AI service. Please try again.';
      }
    }
    if (!out) return json({ error: lastError }, lastStatus);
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
