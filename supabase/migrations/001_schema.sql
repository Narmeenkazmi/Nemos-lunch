-- No-auth / single shared log: no auth.users, no RLS.
-- Run via Supabase SQL editor or `supabase db push` if you use the CLI.

create table if not exists public.food_entries (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  meal_type text not null check (meal_type in ('breakfast', 'snack', 'lunch', 'dinner')),
  food_name text not null,
  brand text,
  quantity numeric,
  unit text,
  serving_size text,
  calories numeric not null,
  protein_g numeric default 0,
  fat_g numeric default 0,
  carbs_g numeric default 0,
  sugar_g numeric default 0,
  created_at timestamptz default now()
);

create index if not exists food_entries_date_idx on public.food_entries (date);

create table if not exists public.water_intake (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  glasses_count integer default 0 not null,
  updated_at timestamptz default now()
);

create table if not exists public.daily_goals (
  id smallint primary key default 1 check (id = 1),
  calorie_goal integer default 2000 not null,
  water_goal integer default 8 not null,
  protein_goal_g integer default 150 not null,
  fat_goal_g integer default 65 not null,
  carbs_goal_g integer default 250 not null
);

insert into public.daily_goals (id) values (1) on conflict (id) do nothing;
