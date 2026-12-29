-- Community lexicon promotion: one approval per distinct completed match.
alter table public.lexicon_entries
  add column if not exists promoted_at timestamptz,
  add column if not exists approval_count integer not null default 0,
  add column if not exists source_game_count integer not null default 0;

create table if not exists public.lexicon_promotion_history (
  id uuid primary key default gen_random_uuid(),
  lexicon_entry_id uuid not null references public.lexicon_entries(id) on delete cascade,
  language public.app_language not null,
  category_key text not null,
  word text not null,
  promoted_at timestamptz not null default now(),
  distinct_completed_games integer not null,
  approvals integer not null
);

alter table public.lexicon_promotion_history enable row level security;
drop policy if exists "Promotion history is publicly readable" on public.lexicon_promotion_history;
create policy "Promotion history is publicly readable"
  on public.lexicon_promotion_history for select using (true);

create or replace function public.refresh_community_lexicon_entry(p_entry_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_games integer;
  v_entry public.lexicon_entries%rowtype;
begin
  select count(distinct a.match_id)::integer
    into v_games
    from public.lexicon_game_approvals a
    join public.matches m on m.id = a.match_id
   where a.lexicon_entry_id = p_entry_id
     and a.approved = true
     and m.status = 'completed';

  select * into v_entry from public.lexicon_entries where id = p_entry_id;
  if not found then return; end if;

  update public.lexicon_entries
     set approval_count = v_games,
         source_game_count = v_games,
         status = case
           when status = 'official' then status
           when v_games >= 10 then 'community'::public.lexicon_status
           else 'pending'::public.lexicon_status
         end,
         promoted_at = case
           when status = 'official' then promoted_at
           when v_games >= 10 then coalesce(promoted_at, now())
           else null
         end
   where id = p_entry_id;

  if v_games >= 10 and v_entry.status <> 'community' and v_entry.status <> 'official' then
    insert into public.lexicon_promotion_history
      (lexicon_entry_id, language, category_key, word, distinct_completed_games, approvals)
    values
      (v_entry.id, v_entry.language, v_entry.category_key, v_entry.word, v_games, v_games);
  end if;
end;
$$;

create or replace function public.on_lexicon_approval_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.refresh_community_lexicon_entry(coalesce(new.lexicon_entry_id, old.lexicon_entry_id));
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_lexicon_approval_refresh on public.lexicon_game_approvals;
create trigger trg_lexicon_approval_refresh
after insert or update or delete on public.lexicon_game_approvals
for each row execute function public.on_lexicon_approval_change();

create or replace function public.on_match_completed_refresh_lexicon()
returns trigger language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if new.status = 'completed' and old.status is distinct from new.status then
    for r in
      select distinct lexicon_entry_id
        from public.lexicon_game_approvals
       where match_id = new.id and approved = true
    loop
      perform public.refresh_community_lexicon_entry(r.lexicon_entry_id);
    end loop;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_match_completed_refresh_lexicon on public.matches;
create trigger trg_match_completed_refresh_lexicon
after update of status on public.matches
for each row execute function public.on_match_completed_refresh_lexicon();
