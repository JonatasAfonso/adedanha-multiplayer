-- Incremento 9: notificações em tempo real e partidas agendadas.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  kind text not null check (kind in ('friend_challenge','challenge_response','room_invite','scheduled_match','schedule_response')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists notifications_user_created_idx on public.notifications(user_id,created_at desc);
alter table public.notifications enable row level security;
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications for select to authenticated using(auth.uid()=user_id);
drop policy if exists "Users receive notifications from themselves" on public.notifications;
create policy "Users receive notifications from themselves" on public.notifications for insert to authenticated with check(auth.uid()=actor_id and auth.uid()<>user_id);
drop policy if exists "Users mark own notifications read" on public.notifications;
create policy "Users mark own notifications read" on public.notifications for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
grant select,insert,update on public.notifications to authenticated;

create table if not exists public.scheduled_matches (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles(id) on delete cascade,
  invitee_id uuid not null references public.profiles(id) on delete cascade,
  scheduled_at timestamptz not null,
  language public.app_language not null default 'pt-BR',
  max_rounds integer not null default 10 check(max_rounds between 1 and 26),
  visibility public.match_visibility not null default 'private',
  status text not null default 'invited' check(status in ('invited','accepted','declined','cancelled','completed')),
  created_at timestamptz not null default now(),
  constraint scheduled_match_not_self check(host_id<>invitee_id)
);
create index if not exists scheduled_matches_host_time_idx on public.scheduled_matches(host_id,scheduled_at);
create index if not exists scheduled_matches_invitee_time_idx on public.scheduled_matches(invitee_id,scheduled_at);
alter table public.scheduled_matches enable row level security;
drop policy if exists "Participants read scheduled matches" on public.scheduled_matches;
create policy "Participants read scheduled matches" on public.scheduled_matches for select to authenticated using(auth.uid()=host_id or auth.uid()=invitee_id);
drop policy if exists "Host creates scheduled match" on public.scheduled_matches;
create policy "Host creates scheduled match" on public.scheduled_matches for insert to authenticated with check(auth.uid()=host_id and host_id<>invitee_id and scheduled_at>now());
drop policy if exists "Invitee responds to scheduled match" on public.scheduled_matches;
create policy "Invitee responds to scheduled match" on public.scheduled_matches for update to authenticated using(auth.uid()=invitee_id and status='invited') with check(auth.uid()=invitee_id and status in ('accepted','declined'));
grant select,insert,update on public.scheduled_matches to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime') then
    begin alter publication supabase_realtime add table public.notifications;
    exception when duplicate_object then null; when others then
      if sqlerrm not ilike '%already member%' then raise; end if;
    end;
    begin alter publication supabase_realtime add table public.friend_challenges;
    exception when duplicate_object then null; when others then
      if sqlerrm not ilike '%already member%' then raise; end if;
    end;
    begin alter publication supabase_realtime add table public.scheduled_matches;
    exception when duplicate_object then null; when others then
      if sqlerrm not ilike '%already member%' then raise; end if;
    end;
  end if;
end $$;
