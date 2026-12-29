-- Incremento 7: public profile cards and friend comparisons.
alter table public.profiles
  add column if not exists profile_theme text not null default 'violet'
  check (profile_theme in ('violet','sunshine','mint','rose'));

create or replace view public.public_player_cards
with (security_invoker = true) as
select p.id as player_id,p.username,p.display_name,p.avatar,p.profile_theme,p.total_points,
       count(h.match_id)::integer as completed_matches,
       count(h.match_id) filter (where h.placement=1)::integer as wins,
       coalesce(max(h.final_points),0)::integer as best_score
from public.profiles p
left join public.player_match_history h on h.player_id=p.id
group by p.id,p.username,p.display_name,p.avatar,p.profile_theme,p.total_points;

grant select on public.public_player_cards to anon, authenticated;
grant update (profile_theme) on public.profiles to authenticated;

-- Exposes display fields and aggregates only; never email, auth metadata, room codes or match history.
