-- ═══════════════════════════════════════════════════════════════════════════
-- AYUV — Supabase Schema
-- Run this entire file once in: Supabase Dashboard → SQL Editor → New Query
-- Safe to re-run (uses IF NOT EXISTS / CREATE OR REPLACE throughout).
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── Profiles ─────────────────────────────────────────────────────────────
-- One row per user, created automatically on signup via trigger below.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  age integer,
  height_cm numeric,
  current_weight_kg numeric,
  goal_weight_kg numeric,
  goal_type text check (goal_type in ('lose', 'gain', 'maintain')) default 'maintain',
  activity_level text check (activity_level in ('sedentary','light','moderate','active','very_active')) default 'moderate',
  avatar_initials text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_initials)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    upper(left(coalesce(new.raw_user_meta_data->>'full_name', new.email), 2))
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ─── Weight Logs ──────────────────────────────────────────────────────────
create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  weight_kg numeric not null,
  logged_at timestamptz default now(),
  note text
);

alter table public.weight_logs enable row level security;

drop policy if exists "Users manage own weight logs" on public.weight_logs;
create policy "Users manage own weight logs" on public.weight_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ─── Heart Rate Logs ──────────────────────────────────────────────────────
create table if not exists public.heart_rate_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bpm integer not null,
  source text check (source in ('camera','watch','manual')) default 'manual',
  confidence integer,
  device_name text,
  logged_at timestamptz default now()
);

alter table public.heart_rate_logs enable row level security;

drop policy if exists "Users manage own heart rate logs" on public.heart_rate_logs;
create policy "Users manage own heart rate logs" on public.heart_rate_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ─── Workouts ─────────────────────────────────────────────────────────────
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  exercises integer default 0,
  duration_minutes integer default 0,
  calories integer default 0,
  intensity text check (intensity in ('Low','Medium','High','Very High')) default 'Medium',
  goal_tag text check (goal_tag in ('lose','gain','maintain')) default 'maintain',
  logged_at timestamptz default now(),
  notes text
);

alter table public.workouts enable row level security;

drop policy if exists "Users manage own workouts" on public.workouts;
create policy "Users manage own workouts" on public.workouts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ─── Meals ────────────────────────────────────────────────────────────────
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text check (category in ('Breakfast','Lunch','Dinner','Snack')) default 'Snack',
  calories integer default 0,
  protein_g numeric default 0,
  carbs_g numeric default 0,
  fat_g numeric default 0,
  goal_tag text check (goal_tag in ('lose','gain','maintain')) default 'maintain',
  logged_at timestamptz default now()
);

alter table public.meals enable row level security;

drop policy if exists "Users manage own meals" on public.meals;
create policy "Users manage own meals" on public.meals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ─── Steps Logs (manual entry) ────────────────────────────────────────────
create table if not exists public.steps_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  steps integer not null check (steps >= 0),
  log_date date not null default current_date,
  source text check (source in ('manual','google_fit')) default 'manual',
  created_at timestamptz default now(),
  unique (user_id, log_date)
);

alter table public.steps_logs enable row level security;

drop policy if exists "Users manage own steps" on public.steps_logs;
create policy "Users manage own steps" on public.steps_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ─── AI Chat History ──────────────────────────────────────────────────────
create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text check (role in ('user','ai')) not null,
  content text not null,
  created_at timestamptz default now()
);

alter table public.ai_messages enable row level security;

drop policy if exists "Users manage own ai messages" on public.ai_messages;
create policy "Users manage own ai messages" on public.ai_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ─── updated_at auto-touch on profiles ────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists touch_profiles_updated_at on public.profiles;
create trigger touch_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.touch_updated_at();

-- ═══════════════════════════════════════════════════════════════════════════
-- Done. Every table above only allows a logged-in user to read/write their
-- OWN rows (auth.uid() = user_id), enforced by the database itself — not
-- just the app — so this is safe even with the publishable (anon) key.
-- ═══════════════════════════════════════════════════════════════════════════
