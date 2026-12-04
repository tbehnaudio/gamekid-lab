-- SURVIVE's own section of the shared Supabase project "tat-staging" (Tom, 2026-12-03: the free plan allows two projects and
-- both are Tick Attack Toe's, so Survivor lives in its own schema there, "separated digitally").
-- Run by hand with the SQL editor or the Supabase tools, NOT as a Supabase migration: Tick Attack Toe's migration history in this
-- project belongs to its own repo, and an extra entry there would upset its `supabase db push`.
-- Applied to tat-staging on 2026-12-03.

create schema if not exists survive;
comment on schema survive is 'SURVIVE (gamekid-lab Survivor game). Separate from Tick Attack Toe. Source: gamekid-lab stories/survivor/server/schema.sql';

-- one row a player: who they are on Discord, the name they play under, and their avatar's look (hair, skin, clothes)
create table if not exists survive.players (
  id uuid primary key references auth.users(id) on delete cascade,
  discord_id text,
  discord_name text,
  name text,
  look jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table survive.players enable row level security;
create policy "players can see the cast" on survive.players for select to authenticated using (true);
create policy "a player makes their own row" on survive.players for insert to authenticated with check (id = auth.uid());
create policy "a player edits their own row" on survive.players for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
grant usage on schema survive to anon, authenticated, service_role;
grant select, insert, update on survive.players to authenticated;
grant all on survive.players to service_role;

-- STILL TO DO (not applied):
--   1. Add "survive" to the Data API's exposed schemas (dashboard: Project Settings, Data API), so the game can reach it.
--   2. Discord sign-in: Tom makes a Discord app and puts its Client ID and Secret into Authentication, Sign In / Providers, Discord.
-- DONE 2026-12-03: Tick Attack Toe's sign-up trigger (public.handle_new_user on auth.users) skips Discord sign-ins (TAT migration
--   0094_skip_survive_signups, in the TAT V3 project, staging only), so Survivor players get no TAT profile, ratings or sign-up request.
