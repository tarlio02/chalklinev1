-- AVATARS AND LEVELS ON THE LEADERBOARD  (applied to Supabase as the migration "leaderboard_avatars"; run after quiz_scores.sql)
-- The avatar is the name of one of the app's own pictures (app/avatars), never an upload. The level comes from the XP a student earns in the app.
-- XP is counted on their device, so what it reports is kept within what someone could really have earned, and it never changes anyone's rank.

alter table public.leaderboard
  add column avatar   text        check (avatar ~ '^a([1-9]|1[0-9]|2[0-4])$'),
  add column xp       integer     not null default 0 check (xp >= 0),
  add column xp_since timestamptz not null default now();       -- when the server first heard from them: the most XP they can have grows from here

-- The same sum as in the app (clAvatar.level in index.html, app/progress.html): level 2 at 25 XP, 3 at 100, 4 at 225, 10 at 2,025.
create function public.leaderboard_level(p_xp integer) returns integer language sql immutable set search_path = '' as $$
  select floor(sqrt(greatest(coalesce(p_xp, 0), 0) / 25.0))::int + 1
$$;

-- A student chose an avatar or reached a new level. Nulls leave things as they are; XP never goes down.
create function public.leaderboard_profile(p_sub text, p_avatar text, p_xp integer) returns void language plpgsql set search_path = '' as $$
begin
  perform public.leaderboard_row(p_sub);
  update public.leaderboard set avatar = coalesce(p_avatar, avatar),
      xp = greatest(xp, least(coalesce(p_xp, 0), 5000 + least(extract(epoch from now() - xp_since) / 86400 * 2000, 1000000)::int))
    where sub = p_sub;
end $$;

create or replace function public.leaderboard_view(p_sub text) returns jsonb language sql stable set search_path = '' as $$
  with top as (select sub, username, avatar, xp, points, gold, silver, bronze, reached_at from public.leaderboard where points > 0 order by points desc, reached_at limit 5),
  me as (select * from public.leaderboard where sub = p_sub)
  select jsonb_build_object(
    'top', coalesce((select jsonb_agg(jsonb_build_object('rank', x.rank, 'username', x.username, 'avatar', x.avatar, 'level', public.leaderboard_level(x.xp), 'points', x.points, 'gold', x.gold, 'silver', x.silver, 'bronze', x.bronze, 'me', x.sub = p_sub)
              order by x.points desc, x.reached_at) from (select *, rank() over (order by points desc) as rank from top) x), '[]'::jsonb),
    'me', (select jsonb_build_object('rank', case when points > 0 then public.leaderboard_rank(points) end, 'username', username, 'avatar', avatar, 'level', public.leaderboard_level(xp), 'points', points, 'gold', gold, 'silver', silver, 'bronze', bronze) from me),
    'students', (select coalesce(sum(students), 0) from public.leaderboard_totals))
$$;

create or replace function public.leaderboard_move(p_from text, p_to text) returns void language plpgsql set search_path = '' as $$
declare f public.leaderboard;
begin
  update public.quiz_runs set sub = p_to where sub = p_from;
  delete from public.leaderboard where sub = p_from returning * into f;
  if not found then return; end if;
  insert into public.leaderboard as l (sub, username, avatar, xp, xp_since, points, gold, silver, bronze, quizzes, reached_at)
    values (p_to, f.username, f.avatar, f.xp, f.xp_since, f.points, f.gold, f.silver, f.bronze, f.quizzes, f.reached_at)
    on conflict (sub) do update set avatar = coalesce(l.avatar, f.avatar), xp = greatest(l.xp, f.xp), xp_since = least(l.xp_since, f.xp_since),
      points = l.points + f.points, gold = l.gold + f.gold, silver = l.silver + f.silver, bronze = l.bronze + f.bronze,
      quizzes = l.quizzes + f.quizzes, reached_at = greatest(l.reached_at, f.reached_at);
end $$;

do $$ declare f text; begin
  foreach f in array array['leaderboard_level(integer)', 'leaderboard_profile(text,text,integer)', 'leaderboard_view(text)', 'leaderboard_move(text,text)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $$;
