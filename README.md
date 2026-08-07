# together

A little private space for two — status, mood, shared updates, and messages — backed by Supabase so it works as a real, persistent website.

## 1. Create a Supabase project

1. Go to https://supabase.com, sign up (free), and create a new project.
2. Once it's ready, open **SQL Editor** in the left sidebar → **New query**.
3. Paste in the contents of `supabase-schema.sql` (included in this project) and run it. This creates the tables (`profiles`, `pairings`, `messages`, `updates`, `hearts`) and turns on realtime for messages/updates/hearts.
4. Go to **Project Settings → API**. Copy the **Project URL** and the **anon public** key — you'll need both next.

## 2. Configure the app locally

```bash
cp .env.example .env
```

Open `.env` and fill in:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Then install and run:

```bash
npm install
npm run dev
```

Open the printed local URL — you should see the onboarding screen.

## 3. Deploy to Vercel

1. Push this project to a GitHub repo.
2. Go to https://vercel.com, sign in with GitHub, and click **Add New → Project**.
3. Import your repo. Vercel will auto-detect it as a Vite project.
4. Before deploying, add your environment variables under **Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. You'll get a public `*.vercel.app` URL anyone can open.

Whenever you push new commits to your repo, Vercel redeploys automatically.

## How pairing works

- On signup you get a random 6-character code.
- Enter your partner's code (either during onboarding or later from the sidebar) to link accounts — this writes a row in `pairings` in both directions.
- Once paired, you and your partner both read/write the same `pair_id` (a sorted combination of both codes) for messages, updates, and hearts, and each fetch each other's `profiles` row for status/mood/location.
- Messages, updates, and hearts sync live via Supabase Realtime; profile/pairing info refreshes every 5 seconds.

## A note on privacy

This app has no login system — "auth" is just knowing a random pair code. The database policies in `supabase-schema.sql` are intentionally permissive so the app works without a backend server. That's fine for a small private project between two people, but:

- Anyone who has your Supabase anon key and guesses (or is given) a pair code can read/write that pair's data.
- Don't put anything you wouldn't want a stranger to see if they guessed the code.

If you want real security later, the natural next step is adding Supabase Auth (email/password or magic link) and rewriting the RLS policies to check `auth.uid()` instead of allowing `true`.
