# LLP: Loyal Life Pilot — Setup Guide

Everything here uses **free** services. Total cost: **₹0**.
Plan for about 30–40 minutes the first time. Follow the steps in order.

---

## What you get

- **Android app** (installable APK) and a **web app** from one code base.
- Sign in with your **Gmail** account.
- A guided onboarding that asks about your life, from childhood to today.
- A **profile dashboard** where you can edit anything, any time.
- An **advisor chat** that remembers your profile.
- Your sensitive answers are **encrypted on your phone** before they are saved.

---

## Step 1 — Create a free Supabase project (your database and sign-in)

1. Go to https://supabase.com and sign up with your Gmail.
2. Click **New project**. Pick any name (e.g. `llp`), set a database password (save it somewhere safe), choose the region **Mumbai (ap-south-1)**, and click **Create**. Wait about 2 minutes.
3. In the left menu, open **SQL Editor → New query**.
4. Open the file `supabase/migrations/0001_init.sql` from this project, copy everything, paste it, and click **Run**. You should see "Success".
5. Go to **Project Settings → API**. Copy:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **anon public** key (a long string starting with `eyJ…`)

---

## Step 2 — Connect the app to your project

1. In the project folder, copy `.env.example` to a new file named `.env.local`.
2. Open `.env.local` and paste the two values from Step 1:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://abcd1234.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
   (These two values are public and safe inside the app. Never paste secret keys here.)

---

## Step 3 — Turn on Google (Gmail) sign-in

1. Go to https://console.cloud.google.com → create a project (free).
2. **APIs & Services → OAuth consent screen** → choose **External** → fill in the app name `LLP` and your email → **Save**. Under **Test users**, add your own Gmail.
3. **APIs & Services → Library**: enable **Gmail API**, **Google Calendar API**, **Google Docs API**, **Google Sheets API**, **Google Drive API**.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID** → type **Web application**.
   - Under **Authorized redirect URIs**, add: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
   - Click **Create**. Copy the **Client ID** and **Client secret**.
5. In Supabase: **Authentication → Providers → Google** → turn on, paste the Client ID and Client secret → **Save**.
6. In Supabase: **Authentication → URL Configuration**:
   - **Site URL**: your web app address (see Step 6), or `http://localhost:8081` while testing.
   - **Redirect URLs**: add `http://localhost:8081/**`, your web app address with `/**`, and `llp://**`.

---

## Step 4 — Turn on the AI advisor (free Gemini key)

1. Go to https://aistudio.google.com/apikey → **Create API key** (free).
2. Install the Supabase command-line tool (one time):
   ```
   npx supabase login
   npx supabase link --project-ref YOUR-PROJECT-REF
   ```
   (`YOUR-PROJECT-REF` is the part before `.supabase.co` in your URL.)
3. Store the key as a secret (it never goes into the app):
   ```
   npx supabase secrets set GEMINI_API_KEY=PASTE_YOUR_KEY_HERE
   ```
4. Deploy the advisor function:
   ```
   npx supabase functions deploy llm-chat --no-verify-jwt
   ```
   (The function checks your sign-in itself, so `--no-verify-jwt` is fine.)

---

## Step 5 — Run the app on your computer (web preview)

1. Install Node.js 20 or newer from https://nodejs.org (free).
2. In the project folder, run:
   ```
   npm install
   npm run web
   ```
3. Open http://localhost:8081 in your browser.

---

## Step 6 — Publish the live web app (free)

Option A — **Netlify Drop** (easiest, no account needed for the first try):
1. Run `npx expo export -p web`. This creates a folder named `dist`.
2. Go to https://app.netlify.com/drop and drag the `dist` folder onto the page.
3. You get a live link. Put that link into Supabase's **Site URL** (Step 3, item 6).

Option B — **Vercel**: import this repository at https://vercel.com/new. Set the build command to `npx expo export -p web` and the output directory to `dist`. Add the two `EXPO_PUBLIC_…` variables under **Environment Variables**.

---

## Step 7 — Build the Android app (installable APK, free)

1. Create a free account at https://expo.dev.
2. In the project folder run, one time:
   ```
   npx eas-cli login
   npx eas-cli init
   npx eas-cli build -p android --profile preview
   ```
3. Wait about 10–15 minutes. Expo gives you a link to download the **.apk** file.
4. Copy the APK to your phone and open it. Allow "Install unknown apps" when asked.
5. Before building, make sure `.env.local` has your Supabase values. For the cloud build, also add them with:
   ```
   npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://…" --environment preview
   npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "eyJ…" --environment preview
   ```

The free Expo plan includes monthly builds. One APK build per change is enough.

---

## Privacy design (short version)

- Health, money, family and phone answers are encrypted on your phone with XChaCha20-Poly1305 before they leave the device.
- The database stores only encrypted text for those fields. Row-level security means each person sees only their own rows.
- The Gemini key lives only on the server (Supabase secret), never in the app.
- Important: the encryption key lives on the device. If you uninstall the app or switch phones, encrypted answers cannot be read and you will be asked to add them again. Non-sensitive answers are unaffected.

---

## Project map (for later changes)

```
app/                  Screens (Expo Router): login, onboarding, tabs
components/           Shared UI pieces (buttons, cards, item editor)
lib/                  Config, theme, Supabase client, API helper, secure storage
modules/              Each feature is one folder with its own index.ts
  core/               Event bus, module registry, logger (the core)
  auth/               Gmail sign-in
  profile/            Life questions, encryption, saving
  onboarding/         Onboarding order and rules
  dashboard/          Home overview
  advisor/            AI chat
supabase/migrations/  Database tables and security rules
supabase/functions/   Server function that talks to Gemini
```

To add a feature: create `modules/<name>/index.ts`, call `registry.register(...)`, and add one import line in `modules/index.ts`. Nothing else needs to change.

---

## Troubleshooting

- **"Supabase is not configured"** → Step 2 is missing or the `.env.local` file is misnamed.
- **Google sign-in shows an error about redirect** → Check Step 3, item 6. The address must match exactly.
- **Advisor says it is not configured** → Step 4, item 3 was skipped.
- **Advisor is busy** → Free Gemini limits reset daily. Try again later.

## Already done by the builder (no action needed)

- **Agent inbox tables and phone notifications** (file `supabase/migrations/0004_agent_and_updates.sql`) were applied to your Supabase project by the builder. Nothing to run.
- **Update notice:** when a newer app version is published, Home shows an "Update is ready" card. Tap it to open the download page. You still install the new APK yourself.
- **Notifications:** after installing the app, tap **Allow** when Android asks. If it does not ask, open phone Settings, then Apps, then LLP, then Notifications, and turn them on.
