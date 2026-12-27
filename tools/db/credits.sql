-- CREDITS (applied to Supabase as the migration "credits"; run after quiz_scores.sql)
--   Bought in packs, or earned a few at a time by studying, and spent on things in the app. Only the worker (service_role) can reach any of this, and prices
--   live in the worker, so an app that has been tampered with can't change a balance or a price. Every change is a line in credit_ledger with a ref that
--   can be used once: a payment message that arrives twice, or a tap sent twice, counts once.
create table public.credits (
  sub     text    primary key check (length(sub) between 5 and 64),
  balance integer not null default 0          -- below 0 only after a refund of credits that were already spent
);
create table public.credit_ledger (
  id    bigint      generated always as identity primary key,
  sub   text        not null,
  delta integer     not null check (delta <> 0),
  kind  text        not null check (kind in ('buy', 'refund', 'medal', 'day', 'week', 'spend')),
  ref   text        not null unique check (length(ref) <= 200),
  what  text,
  at    timestamptz not null default now()
);
create index credit_ledger_sub on public.credit_ledger (sub, at desc);
create table public.credit_items (                -- kept for good: avatar:p3, pen:neon
  sub  text        not null,
  item text        not null check (item ~ '^(avatar|pen):[a-z0-9]{1,20}$'),
  at   timestamptz not null default now(),
  primary key (sub, item)
);
create table public.credit_boosts (               -- extra for one day
  sub        text    not null,
  day        date    not null,
  lesson_sec integer not null default 0,
  quiz       integer not null default 0,
  cards      integer not null default 0,
  primary key (sub, day)
);
alter table public.credits       enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.credit_items  enable row level security;
alter table public.credit_boosts enable row level security;
revoke all on public.credits, public.credit_ledger, public.credit_items, public.credit_boosts from public, anon, authenticated;
grant select, insert, update, delete on public.credits, public.credit_ledger, public.credit_items, public.credit_boosts to service_role;

-- One line in the ledger and the balance with it. True when it counted, false when this ref was used before.
create function public.credits_add(p_sub text, p_delta integer, p_kind text, p_ref text, p_what text default null) returns boolean language plpgsql set search_path = '' as $$
begin
  insert into public.credit_ledger (sub, delta, kind, ref, what) values (p_sub, p_delta, p_kind, p_ref, p_what) on conflict (ref) do nothing;
  if not found then return false; end if;
  insert into public.credits as c (sub, balance) values (p_sub, p_delta) on conflict (sub) do update set balance = c.balance + p_delta;
  return true;
end $$;

create function public.credits_view(p_sub text, p_day date) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'balance', coalesce((select balance from public.credits where sub = p_sub), 0),
    'items', coalesce((select jsonb_agg(item order by at) from public.credit_items where sub = p_sub), '[]'::jsonb),
    'boost', (select jsonb_build_object('lessonSec', lesson_sec, 'quiz', quiz, 'cards', cards) from public.credit_boosts where sub = p_sub and day = p_day),
    'day', p_day)
$$;

-- Money came back: the same share of the credits goes back. p_total is how many of the order's credits are refunded in all so far.
create function public.credits_refund(p_sub text, p_order text, p_total integer) returns integer language plpgsql set search_path = '' as $$
declare was integer; n integer;
begin
  perform 1 from public.credits where sub = p_sub for update;
  select coalesce(-sum(delta), 0) into was from public.credit_ledger where sub = p_sub and kind = 'refund' and what = p_order;
  n := p_total - was; if n <= 0 then return 0; end if;
  perform public.credits_add(p_sub, -n, 'refund', 'refund:' || p_order || ':' || p_total, p_order);
  return n;
end $$;

-- Buys one thing. p_key comes from the tap, so the same tap sent again gives the same answer and is paid once.
create function public.credits_spend(p_sub text, p_item text, p_price integer, p_day date, p_key text, p_lesson integer, p_quiz integer, p_cards integer) returns text language plpgsql set search_path = '' as $$
declare b integer; keep boolean := p_item ~ '^(avatar|pen):'; r text := 'spend:' || p_sub || ':' || p_key;
begin
  if p_price <= 0 then raise exception 'price'; end if;
  insert into public.credits (sub) values (p_sub) on conflict do nothing;
  select balance into b from public.credits where sub = p_sub for update;           -- one purchase at a time for each student
  if exists (select 1 from public.credit_ledger where ref = r) then return 'ok'; end if;
  if keep and exists (select 1 from public.credit_items where sub = p_sub and item = p_item) then return 'owned'; end if;
  if not keep and (select lesson_sec >= 7200 and p_lesson > 0 or quiz >= 30 and p_quiz > 0 or cards >= 30 and p_cards > 0 from public.credit_boosts where sub = p_sub and day = p_day) then return 'max'; end if;
  if b < p_price then return 'poor'; end if;
  perform public.credits_add(p_sub, -p_price, 'spend', r, p_item);
  if keep then insert into public.credit_items (sub, item) values (p_sub, p_item);
  else insert into public.credit_boosts as x (sub, day, lesson_sec, quiz, cards) values (p_sub, p_day, p_lesson, p_quiz, p_cards)
    on conflict (sub, day) do update set lesson_sec = x.lesson_sec + p_lesson, quiz = x.quiz + p_quiz, cards = x.cards + p_cards; end if;
  return 'ok';
end $$;

-- Earned by a medal the server gave: gold 3, silver 2, bronze 1, at most 5 in 24 hours. Gives back how many were earned now.
create function public.credits_medal(p_sub text, p_run uuid) returns integer language plpgsql set search_path = '' as $$
declare m text; n integer;
begin
  select medal into m from public.quiz_runs where id = p_run and sub = p_sub and counted;
  if m is null then return 0; end if;
  insert into public.credits (sub) values (p_sub) on conflict do nothing; perform 1 from public.credits where sub = p_sub for update;
  n := least(case m when 'gold' then 3 when 'silver' then 2 else 1 end, 5 - (select coalesce(sum(delta), 0) from public.credit_ledger where sub = p_sub and kind = 'medal' and at > now() - interval '24 hours'));
  if n <= 0 or not public.credits_add(p_sub, n, 'medal', 'medal:' || p_run) then return 0; end if;
  return n;
end $$;

-- Earned by studying today (the worker checks that they did, or a counted quiz shows it): 1 a day, and 10 more for seven days in a row.
create function public.credits_day(p_sub text, p_day date, p_studied boolean) returns integer language plpgsql set search_path = '' as $$
declare n integer := 0;
begin
  if not p_studied and not exists (select 1 from public.quiz_runs where sub = p_sub and counted and finished_at > now() - interval '12 hours') then return 0; end if;
  if not public.credits_add(p_sub, 1, 'day', 'day:' || p_sub || ':' || p_day, p_day::text) then return 0; end if;
  n := 1;
  if (select count(*) from public.credit_ledger where sub = p_sub and kind = 'day' and what in (select (p_day - g)::text from generate_series(0, 6) g)) = 7
     and not exists (select 1 from public.credit_ledger where sub = p_sub and kind = 'week' and what in (select (p_day - g)::text from generate_series(0, 6) g)) then
    if public.credits_add(p_sub, 10, 'week', 'week:' || p_sub || ':' || p_day, p_day::text) then n := 11; end if;
  end if;
  return n;
end $$;

create function public.credits_forget(p_sub text) returns void language sql set search_path = '' as $$
  delete from public.credits where sub = p_sub; delete from public.credit_items where sub = p_sub; delete from public.credit_boosts where sub = p_sub; delete from public.credit_ledger where sub = p_sub;
$$;
-- An email account that became a Google account keeps its credits (see adoptEmailAccount in the worker).
create function public.credits_move(p_from text, p_to text) returns void language plpgsql set search_path = '' as $$
declare b integer;
begin
  delete from public.credits where sub = p_from returning balance into b;
  if b is not null then insert into public.credits as c (sub, balance) values (p_to, b) on conflict (sub) do update set balance = c.balance + b; end if;
  update public.credit_ledger set sub = p_to where sub = p_from;
  insert into public.credit_items (sub, item, at) select p_to, item, at from public.credit_items where sub = p_from on conflict do nothing; delete from public.credit_items where sub = p_from;
  insert into public.credit_boosts as x (sub, day, lesson_sec, quiz, cards) select p_to, day, lesson_sec, quiz, cards from public.credit_boosts where sub = p_from
    on conflict (sub, day) do update set lesson_sec = x.lesson_sec + excluded.lesson_sec, quiz = x.quiz + excluded.quiz, cards = x.cards + excluded.cards; delete from public.credit_boosts where sub = p_from;
end $$;

do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in
    ('credits_add', 'credits_view', 'credits_refund', 'credits_spend', 'credits_medal', 'credits_day', 'credits_forget', 'credits_move') loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated'; execute 'grant execute on function ' || f || ' to service_role';
  end loop;
end $$;
