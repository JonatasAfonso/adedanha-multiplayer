-- Incremento 8: friend challenges and accepted friend relationships.
create table if not exists public.friend_challenges (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint friend_challenge_not_self check(sender_id <> receiver_id)
);

create unique index if not exists friend_challenges_one_pending_pair
on public.friend_challenges(least(sender_id,receiver_id),greatest(sender_id,receiver_id))
where status='pending';

alter table public.friend_challenges enable row level security;
drop policy if exists "Participants can view their challenges" on public.friend_challenges;
create policy "Participants can view their challenges" on public.friend_challenges
for select to authenticated using(auth.uid()=sender_id or auth.uid()=receiver_id);
drop policy if exists "Users can send challenges" on public.friend_challenges;
create policy "Users can send challenges" on public.friend_challenges
for insert to authenticated with check(auth.uid()=sender_id and sender_id<>receiver_id);
drop policy if exists "Receivers can respond to challenges" on public.friend_challenges;
create policy "Receivers can respond to challenges" on public.friend_challenges
for update to authenticated using(auth.uid()=receiver_id and status='pending')
with check(auth.uid()=receiver_id and status in ('accepted','declined'));

grant select,insert,update on public.friend_challenges to authenticated;
