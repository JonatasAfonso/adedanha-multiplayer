-- Incremento 5: lifetime points and safe weekly leaderboard access.
-- Only the first transition of a match-player row to completed_at contributes points.
create or replace function public.add_completed_match_points()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.completed_at is null and new.completed_at is not null then
    update public.profiles
       set total_points = total_points + new.final_points
     where id = new.player_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_match_player_points on public.match_players;
create trigger trg_match_player_points
after update of completed_at on public.match_players
for each row execute function public.add_completed_match_points();

grant select on public.weekly_leaderboard to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (username, display_name, avatar, preferred_language) on public.profiles to authenticated;

-- The view intentionally retains one row per player and UTC week, so past weeks remain queryable.
