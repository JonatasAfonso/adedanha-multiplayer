-- Adedanha Party v4.0 — Supabase foundation
create extension if not exists pgcrypto;

create type public.app_language as enum ('pt-BR', 'en-US');
create type public.match_visibility as enum ('public', 'private');
create type public.match_status as enum ('lobby', 'in_progress', 'completed', 'cancelled');
create type public.lexicon_status as enum ('official', 'community', 'pending', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  display_name text not null,
  avatar text not null default '🎮',
  preferred_language public.app_language not null default 'pt-BR',
  total_points bigint not null default 0 check (total_points >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,18}$')
);
create unique index profiles_username_lower_uq on public.profiles (lower(username));

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  room_code text unique,
  host_id uuid references public.profiles(id) on delete set null,
  visibility public.match_visibility not null,
  language public.app_language not null default 'pt-BR',
  max_rounds integer not null default 10 check (max_rounds between 1 and 26),
  rounds_played integer not null default 0 check (rounds_played >= 0),
  status public.match_status not null default 'lobby',
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint completed_match_has_date check (status <> 'completed' or completed_at is not null)
);
create index matches_completed_at_idx on public.matches (completed_at desc) where status = 'completed';

create table public.match_players (
  match_id uuid not null references public.matches(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete restrict,
  final_points integer not null default 0 check (final_points >= 0),
  joined_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (match_id, player_id)
);
create index match_players_player_idx on public.match_players (player_id, completed_at desc);

create table public.match_rounds (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  round_number integer not null check (round_number between 1 and 26),
  letter char(1) not null check (letter between 'A' and 'Z'),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (match_id, round_number)
);

create table public.round_answers (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.match_rounds(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete restrict,
  category_key text not null,
  answer text not null default '',
  normalized_answer text not null default '',
  validation_status text not null default 'pending'
    check (validation_status in ('valid', 'invalid', 'review', 'empty')),
  points integer not null default 0 check (points >= 0),
  created_at timestamptz not null default now(),
  unique (round_id, player_id, category_key)
);

create table public.lexicon_entries (
  id uuid primary key default gen_random_uuid(),
  language public.app_language not null,
  category_key text not null,
  word text not null,
  normalized_word text not null,
  status public.lexicon_status not null default 'pending',
  promoted_at timestamptz,
  source_game_count integer not null default 0 check (source_game_count >= 0),
  approval_count integer not null default 0 check (approval_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (language, category_key, normalized_word)
);
create table public.lexicon_game_approvals (
  id uuid primary key default gen_random_uuid(),
  lexicon_entry_id uuid not null references public.lexicon_entries(id) on delete cascade,
  match_id uuid not null references public.matches(id) on delete cascade,
  approved boolean not null,
  created_at timestamptz not null default now(),
  unique (lexicon_entry_id, match_id)
);
create index lexicon_entries_lookup_idx on public.lexicon_entries (language, category_key, normalized_word);

-- Only completed games count. Public and private games have equal weight.
-- UTC week boundaries preserve historical weekly rankings.
create view public.weekly_leaderboard as
select date_trunc('week', mp.completed_at at time zone 'UTC')::date as week_start,
       p.id as player_id, p.username, p.display_name, p.avatar,
       sum(mp.final_points)::bigint as points, count(*)::integer as completed_matches
from public.match_players mp
join public.matches m on m.id = mp.match_id
join public.profiles p on p.id = mp.player_id
where m.status = 'completed' and mp.completed_at is not null
group by 1, 2, 3, 4, 5;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger lexicon_entries_set_updated_at before update on public.lexicon_entries
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare candidate text;
begin
  candidate := coalesce(nullif(new.raw_user_meta_data ->> 'username', ''),
    'player_' || substr(replace(new.id::text, '-', ''), 1, 10));
  insert into public.profiles (id, username, display_name, avatar)
  values (new.id, candidate,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), candidate),
    coalesce(nullif(new.raw_user_meta_data ->> 'avatar', ''), '🎮'));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

alter table public.matches enable row level security;
create policy "Completed matches are publicly readable" on public.matches
for select using (status = 'completed' or host_id = auth.uid());

alter table public.match_players enable row level security;
create policy "Match results are readable" on public.match_players for select using (
  exists (select 1 from public.matches m where m.id = match_id and (m.status = 'completed' or m.host_id = auth.uid()))
);

alter table public.match_rounds enable row level security;
create policy "Rounds are readable for completed matches" on public.match_rounds for select using (
  exists (select 1 from public.matches m where m.id = match_id and m.status = 'completed')
);

alter table public.round_answers enable row level security;
create policy "Answers are readable for completed matches" on public.round_answers for select using (
  exists (select 1 from public.match_rounds r join public.matches m on m.id = r.match_id
          where r.id = round_id and m.status = 'completed')
);

alter table public.lexicon_entries enable row level security;
create policy "Approved lexicon entries are readable" on public.lexicon_entries
for select using (status in ('official', 'community'));

alter table public.lexicon_game_approvals enable row level security;
create policy "Lexicon approval history is not public" on public.lexicon_game_approvals
for select using (false);

-- All writes to matches, scores, answers and lexical approvals are server-only.
-- Never expose SUPABASE_SERVICE_ROLE_KEY in browser code.
