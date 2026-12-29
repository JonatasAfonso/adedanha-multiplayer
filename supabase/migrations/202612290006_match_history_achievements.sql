-- Incremento 6: player match history view.
-- Rank is computed within each completed match; ties share the same placement.
create or replace view public.player_match_history
with (security_invoker = true) as
select
  mp.player_id,
  mp.match_id,
  mp.completed_at,
  mp.final_points,
  m.visibility,
  m.language,
  m.rounds_played,
  rank() over (partition by mp.match_id order by mp.final_points desc)::integer as placement,
  count(*) over (partition by mp.match_id)::integer as player_count
from public.match_players mp
join public.matches m on m.id = mp.match_id
where m.status = 'completed'
  and mp.completed_at is not null;

grant select on public.player_match_history to authenticated;

-- Profile owners can inspect their own full history; completed match metadata is already public.
