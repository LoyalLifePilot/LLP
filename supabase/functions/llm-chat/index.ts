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
    max: 2000,
    temp: 0.5,
    system: `You write a professional CV from the user's profile. Output clean Markdown with these sections, in order: Name and contact (only what the profile has), Summary (3 lines), Experience (most recent first, bullet points with results), Education, Skills, Projects, Certifications. Use action verbs and numbers where the profile gives them. Do not invent employers, dates, degrees or numbers. If a section has no data, leave it out. End with a short line under "Missing details to strengthen this CV" listing up to 3 things the user could add.`,
  },
  linkedin: {
    max: 1500,
    temp: 0.6,
    system: `You write a LinkedIn profile from the user's profile. Output Markdown with these sections: Headline (max 220 characters), About (first person, 3 short paragraphs, warm and specific), Experience highlights (3-5 bullets), Skills (top 10, comma separated), Suggested featured items (2-3). Do not invent facts that are not in the profile. End with one line under "Next step" suggesting what to post or update this week.`,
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

    // Give the AI a fixed time limit so the app always gets a readable reply, never a silent failure.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    let res: Response;
    try {
      res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: `${system}\n\nUSER PROFILE:\n${profile || '(not provided yet)'}` }] },
          contents,
          generationConfig: {
            temperature: task ? task.temp : 0.7,
            maxOutputTokens: task ? task.max : 700,
            // Keep thinking light so replies arrive quickly on the free tier.
            thinkingConfig: { thinkingLevel: 'low' },
          },
        }),
      },
    );
    } catch (e) {
      clearTimeout(timer);
      const aborted = (e as Error).name === 'AbortError';
      return json({ error: aborted ? 'The writer took too long. Please tap the button again.' : 'Could not reach the AI service. Please try again.' }, 504);
    }
    clearTimeout(timer);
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
