# AYUV — Full Health Platform (Supabase + Groq AI)

This build adds real authentication, a real database, and real AI to your AYUV app.
All mock/fake data has been removed — everything you see is now editable, per-user,
and persisted in Supabase.

## What's included

### 1. Authentication (Supabase Auth)
- `/login` and `/signup` pages — email + password
- Every other route is protected; signed-out users are redirected to `/login`
- A `profiles` row is auto-created for every new user (via a Postgres trigger)
- Sign out from the sidebar (desktop) or Profile page

### 2. Real, editable data (Supabase Postgres + Row Level Security)
Every page that used to show hardcoded mock data now reads/writes real rows scoped
to the logged-in user:
- **Dashboard** — real heart rate, steps, calories, weight, and recent workouts
- **Heart Rate** — camera PPG + smartwatch readings saved to `heart_rate_logs`
- **Fitness** — log/delete workouts (`workouts` table), with a duration chart
- **Nutrition** — log/delete meals (`meals` table), with a live macro breakdown
- **Weight Goal** *(new page)* — set a goal (lose/gain/maintain), log weight over
  time, see a trend chart, and generate an AI plan
- **Analytics** — aggregated charts across all your real history
- **Profile** — every field (name, age, height, weight, goal, activity level) is
  tap-to-edit inline

**Security:** every table has Row Level Security policies that only allow a user to
read/write their *own* rows (`auth.uid() = user_id`). This is enforced by the
database itself, so it's safe even though the app uses the public/anon Supabase key.

### 3. Real AI — powered by Groq (via a secure server-side proxy)
Two Netlify Functions (`netlify/functions/groq-chat.cjs` and `groq-plan.cjs`) call
Groq's API using `openai/gpt-oss-120b`. **Your Groq API key lives only in Netlify's
environment variables — it is never bundled into frontend code and was never written
into any file in this project.**

- **AI Coach chat** — real LLM responses (not canned), aware of your logged weight,
  goal, and recent heart rate; full conversation history is saved to `ai_messages`
- **AI Exercise & Diet Plan** (on the Weight Goal page) — generates a structured
  plan (calorie target, macros, exercises, meals) tailored to your lose/gain/maintain
  goal; one tap adds any suggested exercise or meal straight into your real log

### 4. Steps — manual entry (Google Fit OAuth noted as a future option)
Browsers cannot read a phone's native step counter (that's an OS-level permission
only native apps get via HealthKit/Health Connect). So step tracking here is:
- **Manual entry** — log today's steps from the Dashboard, stored in `steps_logs`
- Google Fit OAuth sync is *not* wired up yet — it needs a Google Cloud OAuth
  client you'd set up separately. The data model (`source: 'google_fit'`) is
  already there for when you're ready to add it.

### 5. Real heart rate (unchanged from before, now saving to Supabase)
- **Measure with Camera** — rear camera + flashlight, live PPG waveform, real
  peak-detection BPM (no random numbers)
- **Connect Smart Watch** — Web Bluetooth, reads the standard BLE Heart Rate
  service from any compatible watch/strap

---

## ⚠️ One-time setup required before this works

### Step 1 — Run the database schema
1. Go to your Supabase project → **SQL Editor** → **New query**
2. Paste the entire contents of `supabase/schema.sql` and run it
3. This creates all tables, the auto-profile trigger, and all RLS policies

### Step 2 — Set your Groq API key in Netlify (do this AFTER deploying)
1. Deploy this project to Netlify (drag-and-drop the zip, or connect a git repo)
2. Go to **Site settings → Environment variables**
3. Add a new variable: `GROQ_API_KEY` = *(your Groq key)*
4. Redeploy (or trigger a new deploy) so the function picks up the new env var

The Supabase URL and publishable key are already included in `.env` and are safe to
ship — that's what "publishable" means (protected by RLS, not a secret).

### Step 3 — Local development (optional)
```bash
npm install
npm run dev
```
To test the Groq-powered AI features locally, install the Netlify CLI and run
`netlify dev` instead of `vite dev`, with `GROQ_API_KEY` set in your shell or a
local `.env` (never commit a real Groq key).

---

## Database structure
See `supabase/schema.sql` for the full definitions. Summary:

| Table | Purpose |
|---|---|
| `profiles` | name, age, height, weight, goal type, activity level |
| `weight_logs` | every weight entry over time |
| `heart_rate_logs` | every BPM reading (camera / watch / manual) |
| `workouts` | logged exercise sessions |
| `meals` | logged food entries with macros |
| `steps_logs` | one row per day, manual or (future) Google Fit |
| `ai_messages` | full AI Coach conversation history |

## Browser support notes
- Camera torch (flashlight) control needs Chrome/Edge on Android with a rear
  camera; iOS Safari falls back to ambient-light measurement
- Web Bluetooth (smartwatch) needs Chrome/Edge on Android or desktop; **not**
  supported on any iOS browser (Apple platform restriction)
