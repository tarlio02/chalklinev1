-- QUIZ MEDALS AND THE WORLD LEADERBOARD  (applied to Supabase as the migration "quiz_scores")
-- Only the worker (service_role) can reach any of this: row level security is on with no policies, and the public roles have no
-- rights on the tables or the functions. The browser never sends a score. It sends one answer at a time; the worker marks it against
-- the key it kept, and the functions below do the rest: one mark per question, one finish per quiz, points worked out here.

create table public.quiz_runs (
  id          uuid        primary key default gen_random_uuid(),
  sub         text        not null check (length(sub) between 5 and 64),
  n           smallint    not null check (n between 1 and 60),
  marks       text        not null,                     -- one letter per question: - not answered, 1 right, 0 wrong, x wrong and looked at again
  created_at  timestamptz not null default now(),
  finished_at timestamptz,
  correct     smallint,
  accuracy    numeric(5,2),
  medal       text        check (medal in ('gold','silver','bronze')),
  points      smallint    not null default 0,
  counted     boolean     not null default false,       -- false: finished, but not worth points (see quiz_run_finish)
  why         text,
  constraint quiz_runs_marks_fit  check (char_length(marks) = n and marks ~ '^[-10x]+$'),
  constraint quiz_runs_result_fit check (
    (finished_at is null and correct is null and accuracy is null and medal is null and points = 0 and not counted)
    or (finished_at is not null and correct between 0 and n and accuracy between 0 and 100
        and medal is not distinct from (case when accuracy >= 90 then 'gold' when accuracy >= 70 then 'silver' when accuracy >= 50 then 'bronze' end)
        and points = (case when not counted then 0 when medal = 'gold' then 100 when medal = 'silver' then 70 when medal = 'bronze' then 50 else 0 end)))
);
create index quiz_runs_sub_open on public.quiz_runs (sub, created_at) where finished_at is null;
create index quiz_runs_sub_day  on public.quiz_runs (sub, finished_at) where counted;

create table public.leaderboard (
  sub        text        primary key check (length(sub) between 5 and 64),
  username   text        not null check (username ~ '^[A-Za-z0-9_]{3,16}$'),
  points     integer     not null default 0 check (points >= 0),
  gold       integer     not null default 0 check (gold >= 0),
  silver     integer     not null default 0 check (silver >= 0),
  bronze     integer     not null default 0 check (bronze >= 0),
  quizzes    integer     not null default 0 check (quizzes >= 0),
  reached_at timestamptz not null default now(),        -- when they got to these points: first there is listed first
  constraint leaderboard_points_fit check (points = gold * 100 + silver * 70 + bronze * 50)
);
create unique index leaderboard_username on public.leaderboard (lower(username));
create index leaderboard_top on public.leaderboard (points desc, reached_at) where points > 0;

-- How many students have each total. A student's world rank is 1 + everyone on a higher total, so it is added up from this small table
-- (one row per different total) and stays instant with millions of students. Kept right by the trigger, whatever changes the points.
create table public.leaderboard_totals (
  points   integer primary key check (points > 0),
  students integer not null check (students >= 0)
);

create function public.leaderboard_count() returns trigger language plpgsql set search_path = '' as $$
declare was integer := 0; now_at integer := 0; p integer;
begin
  if tg_op <> 'INSERT' then was := old.points; end if;
  if tg_op <> 'DELETE' then now_at := new.points; end if;
  if was = now_at then return null; end if;
  -- always the lower total first, so two students finishing at once can never block each other
  foreach p in array array[least(was, now_at), greatest(was, now_at)] loop
    if p = 0 then continue; end if;
    if p = was then update public.leaderboard_totals set students = students - 1 where points = p;
    else insert into public.leaderboard_totals as t (points, students) values (p, 1) on conflict (points) do update set students = t.students + 1; end if;
  end loop;
  return null;
end $$;
create trigger leaderboard_count after insert or delete or update of points on public.leaderboard for each row execute function public.leaderboard_count();

alter table public.quiz_runs          enable row level security;
alter table public.leaderboard        enable row level security;
alter table public.leaderboard_totals enable row level security;
revoke all on public.quiz_runs, public.leaderboard, public.leaderboard_totals from public, anon, authenticated;
grant select, insert, update, delete on public.quiz_runs, public.leaderboard, public.leaderboard_totals to service_role;

-- A made-up name for everyone, never their real one, until they choose their own.
create function public.leaderboard_row(p_sub text) returns void language plpgsql set search_path = '' as $$
declare
  a text[] := array['Brave','Bright','Calm','Clever','Cosmic','Merry','Daring','Eager','Golden','Happy','Keen','Lucky','Mighty','Noble','Quick','Sharp','Solar','Sunny','Swift','Wise'];
  b text[] := array['Atlas','Badger','Comet','Whale','Eagle','Falcon','Fox','Koala','Lion','Lynx','Otter','Owl','Panda','Pixel','Planet','Puffin','Quill','Rocket','Tiger','Turtle'];
begin
  if exists (select 1 from public.leaderboard where sub = p_sub) then return; end if;
  for i in 1..12 loop
    begin
      insert into public.leaderboard (sub, username)
        values (p_sub, a[1 + floor(random() * 20)::int] || b[1 + floor(random() * 20)::int] || (10 + floor(random() * (case when i < 6 then 990 else 9990 end)))::int)
        on conflict (sub) do nothing;
      return;
    exception when unique_violation then null;          -- that name is taken: try another
    end;
  end loop;
  raise exception 'no free name';
end $$;

create function public.quiz_run_start(p_sub text, p_n integer) returns uuid language plpgsql set search_path = '' as $$
declare r uuid;
begin
  delete from public.quiz_runs where sub = p_sub and finished_at is null and created_at < now() - interval '60 days';
  insert into public.quiz_runs (sub, n, marks) values (p_sub, p_n, repeat('-', p_n)) returning id into r;
  return r;
end $$;

-- Marks question p_i (0, 1, 2...). The first mark stands: answering again changes nothing. A wrong answer can be looked at again once.
-- p_mark null just reads. Gives back { mark, fresh, finished } or null when the quiz is not this student's.
create function public.quiz_run_mark(p_run uuid, p_sub text, p_i integer, p_mark text, p_again boolean default false) returns jsonb
language plpgsql set search_path = '' as $$
declare r public.quiz_runs; c text; fresh boolean := false;
begin
  select * into r from public.quiz_runs where id = p_run and sub = p_sub for update;
  if not found or p_i < 0 or p_i >= r.n then return null; end if;
  c := substr(r.marks, p_i + 1, 1);
  if p_mark is not null and r.finished_at is null and p_mark in ('0', '1') and c = (case when p_again then '0' else '-' end) then
    c := case when p_again and p_mark = '0' then 'x' else p_mark end; fresh := true;
    update public.quiz_runs set marks = overlay(marks placing c from p_i + 1 for 1) where id = p_run;
  end if;
  return jsonb_build_object('mark', c, 'fresh', fresh, 'finished', r.finished_at is not null);
end $$;

create function public.leaderboard_rank(p_points integer) returns bigint language sql stable set search_path = '' as $$
  select 1 + coalesce(sum(students), 0) from public.leaderboard_totals where points > p_points
$$;

-- Finishes a quiz, once. The score comes from the marks above and from nowhere else.
create function public.quiz_run_finish(p_run uuid, p_sub text) returns jsonb language plpgsql set search_path = '' as $$
declare r public.quiz_runs; l public.leaderboard; again boolean := true; acc numeric; m text;
begin
  select * into r from public.quiz_runs where id = p_run and sub = p_sub for update;
  if not found then return null; end if;
  if r.finished_at is null then
    again := false;
    perform public.leaderboard_row(p_sub);
    select * into l from public.leaderboard where sub = p_sub for update;          -- one finish at a time for each student
    r.finished_at := now();
    r.correct := char_length(r.marks) - char_length(replace(r.marks, '1', ''));
    acc := r.correct::numeric * 100 / r.n;
    m := case when acc >= 90 then 'gold' when acc >= 70 then 'silver' when acc >= 50 then 'bronze' end;
    r.why := case
      when m is null then 'low'
      when r.n < 5 then 'short'                                                     -- too few questions to be worth points
      when now() - r.created_at < make_interval(secs => r.n * 1.5) then 'fast'      -- faster than anyone can read: a script
      when (select count(*) from public.quiz_runs where sub = p_sub and counted and finished_at > now() - interval '24 hours') >= 10 then 'day'
    end;
    r.counted := r.why is null;
    r.points := case when not r.counted then 0 when m = 'gold' then 100 when m = 'silver' then 70 else 50 end;
    -- cut, never rounded up: 89.999 is 89.99, so what is shown always agrees with the medal
    update public.quiz_runs set finished_at = r.finished_at, correct = r.correct, accuracy = trunc(acc, 2), medal = m, points = r.points, counted = r.counted, why = r.why
      where id = p_run returning * into r;
    update public.leaderboard set quizzes = quizzes + 1,
        gold = gold + (r.counted and m = 'gold')::int, silver = silver + (r.counted and m = 'silver')::int, bronze = bronze + (r.counted and m = 'bronze')::int,
        points = points + r.points, reached_at = case when r.points > 0 then now() else reached_at end
      where sub = p_sub returning * into l;
  else
    select * into l from public.leaderboard where sub = p_sub;
  end if;
  return jsonb_build_object('correct', r.correct, 'total', r.n, 'accuracy', r.accuracy, 'medal', r.medal, 'points', r.points, 'counted', r.counted, 'why', r.why,
    'marks', r.marks, 'again', again, 'sum', coalesce(l.points, 0), 'rank', case when l.points > 0 then public.leaderboard_rank(l.points) end);
end $$;

-- What the Leaderboard shows: the top five in the world and the student asking. No ids, no emails, no real names.
create function public.leaderboard_view(p_sub text) returns jsonb language sql stable set search_path = '' as $$
  with top as (select sub, username, points, gold, silver, bronze, reached_at from public.leaderboard where points > 0 order by points desc, reached_at limit 5),
  me as (select * from public.leaderboard where sub = p_sub)
  select jsonb_build_object(
    'top', coalesce((select jsonb_agg(jsonb_build_object('rank', x.rank, 'username', x.username, 'points', x.points, 'gold', x.gold, 'silver', x.silver, 'bronze', x.bronze, 'me', x.sub = p_sub)
              order by x.points desc, x.reached_at) from (select *, rank() over (order by points desc) as rank from top) x), '[]'::jsonb),
    'me', (select jsonb_build_object('rank', case when points > 0 then public.leaderboard_rank(points) end, 'username', username, 'points', points, 'gold', gold, 'silver', silver, 'bronze', bronze) from me),
    'students', (select coalesce(sum(students), 0) from public.leaderboard_totals))
$$;

create function public.leaderboard_rename(p_sub text, p_name text) returns text language plpgsql set search_path = '' as $$
begin
  perform public.leaderboard_row(p_sub);
  update public.leaderboard set username = p_name where sub = p_sub;
  return 'ok';
exception when unique_violation then return 'taken';
end $$;

-- Someone deleted their account: their results and their place go with it.
create function public.leaderboard_forget(p_sub text) returns void language sql set search_path = '' as $$
  delete from public.quiz_runs where sub = p_sub;
  delete from public.leaderboard where sub = p_sub;
$$;

-- An email account that became a Google account (see adoptEmailAccount in the worker): what it earned moves across.
create function public.leaderboard_move(p_from text, p_to text) returns void language plpgsql set search_path = '' as $$
declare f public.leaderboard;
begin
  update public.quiz_runs set sub = p_to where sub = p_from;
  delete from public.leaderboard where sub = p_from returning * into f;
  if not found then return; end if;
  insert into public.leaderboard as l (sub, username, points, gold, silver, bronze, quizzes, reached_at)
    values (p_to, f.username, f.points, f.gold, f.silver, f.bronze, f.quizzes, f.reached_at)
    on conflict (sub) do update set points = l.points + f.points, gold = l.gold + f.gold, silver = l.silver + f.silver, bronze = l.bronze + f.bronze,
      quizzes = l.quizzes + f.quizzes, reached_at = greatest(l.reached_at, f.reached_at);
end $$;

do $$ declare f text; begin
  foreach f in array array['leaderboard_count()', 'leaderboard_row(text)', 'quiz_run_start(text,integer)', 'quiz_run_mark(uuid,text,integer,text,boolean)', 'leaderboard_rank(integer)',
    'quiz_run_finish(uuid,text)', 'leaderboard_view(text)', 'leaderboard_rename(text,text)', 'leaderboard_forget(text)', 'leaderboard_move(text,text)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $$;
