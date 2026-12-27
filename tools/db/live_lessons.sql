-- SHARED LIVE LESSONS AND FRIENDS. Students are shown by their leaderboard username and avatar only: never an e-mail, a real name or a photo.
--   A student opens a room for the lesson on their whiteboard and shares its link. Whoever joins needs an account, gets a seat (1 on Free, 5 on a paid
--   plan) and receives the room's private channel and key. The lesson itself is never stored: it travels encrypted between the browsers in the room.
--   Friends are two students who both said yes. Students who chose to be seen can also find each other: only within their own age group, only by what they
--   study, never by place, school or real name. Only the worker (service_role) can reach any of this.
begin;

create table public.live_rooms (
  code       text        primary key check (code ~ '^[A-Za-z0-9]{16,24}$'),      -- what the link carries
  host       text        not null,
  title      text        not null default '' check (length(title) <= 80),
  topic      text        not null,                                               -- the private channel, and the key its messages are locked with
  secret     text        not null,
  pub        text        not null check (length(pub) <= 400),                    -- the host's signature key: only the host can steer the lesson
  cap        integer     not null check (cap between 1 and 20),
  created_at timestamptz not null default now(),
  beat_at    timestamptz not null default now(),                                 -- the host's app says "still here" once a minute
  ended_at   timestamptz
);
create index live_rooms_host on public.live_rooms (host) where ended_at is null;
create index live_rooms_old on public.live_rooms (created_at);

create table public.live_members (
  code      text        not null references public.live_rooms (code) on delete cascade,
  sub       text        not null,
  mid       text        not null,                                                -- how the browsers in the room refer to this person
  joined_at timestamptz not null default now(),
  left_at   timestamptz,
  removed   boolean     not null default false,
  primary key (code, sub)
);
create index live_members_sub on public.live_members (sub);

create table public.live_invites (
  code     text        not null references public.live_rooms (code) on delete cascade,
  to_sub   text        not null,
  sent_at  timestamptz not null default now(),
  no_thanks boolean    not null default false,
  primary key (code, to_sub)
);
create index live_invites_to on public.live_invites (to_sub);

-- one row for each pair, the smaller id first. state: asked (waiting for the one who did not ask), friends, blocked (by asked_by),
-- declined (asked_by was turned down: to them it still looks sent, and asking again reaches nobody), closed (the same, and they took it back)
create table public.friends (
  a        text        not null,
  b        text        not null,
  state    text        not null check (state in ('asked', 'friends', 'blocked', 'declined', 'closed')),
  asked_by text        not null,
  at       timestamptz not null default now(),
  primary key (a, b),
  check (a < b and asked_by in (a, b))
);
create index friends_b on public.friends (b);

-- Finding each other. Nobody is here until they choose to be seen. band keeps school students and adults apart; grade keeps school students near their own.
create table public.social_profiles (
  sub      text        primary key,
  shown    boolean     not null default false,
  band     text        not null check (band in ('school', 'adult')),
  grade    smallint    check (grade between 7 and 13),
  subjects text[]      not null default '{}' check (cardinality(subjects) <= 12),
  seen_at  timestamptz not null default now(),
  hidden   boolean     not null default false                                      -- reported by several students: no longer shown to anyone
);
create index social_profiles_near on public.social_profiles (band, seen_at desc) where shown and not hidden;
create table public.social_reports (
  about text        not null,
  by    text        not null,
  at    timestamptz not null default now(),
  primary key (about, by)
);
create index social_reports_by on public.social_reports (by);
alter table public.social_profiles enable row level security;
alter table public.social_reports  enable row level security;
alter table public.live_rooms   enable row level security;
alter table public.live_members enable row level security;
alter table public.live_invites enable row level security;
alter table public.friends      enable row level security;
revoke all on public.live_rooms, public.live_members, public.live_invites, public.friends, public.social_profiles, public.social_reports from public, anon, authenticated;
grant select, insert, update, delete on public.live_rooms, public.live_members, public.live_invites, public.friends, public.social_profiles, public.social_reports to service_role;

-- who someone is, as other students may see them
create function public.live_face(p_sub text) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('name', l.username, 'avatar', l.avatar, 'level', public.leaderboard_level(l.xp)) from public.leaderboard l where l.sub = p_sub
$$;

create function public.live_open(p public.live_rooms) returns boolean language sql stable set search_path = '' as $$
  select p.ended_at is null and p.beat_at > now() - interval '10 minutes' and p.created_at > now() - interval '12 hours'
$$;

create function public.live_people(p_code text) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(public.live_face(m.sub) || jsonb_build_object('mid', m.mid) order by m.joined_at), '[]'::jsonb)
  from public.live_members m where m.code = p_code and m.left_at is null and not m.removed
$$;

-- Opens a room, or takes up the one this student already had (after a refresh). A student has one room at a time.
create function public.live_start(p_sub text, p_code text, p_resume text, p_title text, p_topic text, p_secret text, p_pub text, p_cap integer) returns jsonb
language plpgsql set search_path = '' as $$
declare r public.live_rooms;
begin
  perform public.leaderboard_row(p_sub);
  select * into r from public.live_rooms where code = p_resume and host = p_sub for update;
  if found and public.live_open(r) then
    update public.live_rooms set pub = p_pub, beat_at = now(), title = left(p_title, 80), cap = p_cap where code = r.code returning * into r;
  else
    update public.live_rooms set ended_at = now() where host = p_sub and ended_at is null;
    insert into public.live_rooms (code, host, title, topic, secret, pub, cap) values (p_code, p_sub, left(p_title, 80), p_topic, p_secret, p_pub, p_cap) returning * into r;
  end if;
  update public.live_rooms set ended_at = now() where host = p_sub and ended_at is null and code <> r.code;
  return jsonb_build_object('code', r.code, 'topic', r.topic, 'secret', r.secret, 'cap', r.cap, 'me', public.live_face(p_sub), 'people', public.live_people(r.code));
end $$;

-- every hour (the worker's timer): what is over is forgotten, with its seats and invitations
create function public.live_tidy() returns void language sql set search_path = '' as $$
  delete from public.live_rooms where created_at < now() - interval '2 days'
$$;

-- What the link shows before joining. No sign-in needed, so it says very little.
create function public.live_peek(p_code text) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('open', public.live_open(r), 'title', r.title, 'host', public.live_face(r.host)) from public.live_rooms r where r.code = p_code
$$;

-- A seat in the room, or why not: gone, own, removed, full. Joining again gives the same seat (and the room's newest key).
create function public.live_join(p_sub text, p_code text, p_mid text) returns jsonb language plpgsql set search_path = '' as $$
declare r public.live_rooms; m public.live_members;
begin
  select * into r from public.live_rooms where code = p_code for update;          -- one at a time, so two people can't take the last seat
  if not found or not public.live_open(r) then return jsonb_build_object('no', 'gone'); end if;
  if r.host = p_sub then return jsonb_build_object('no', 'own'); end if;
  if exists (select 1 from public.friends f where f.a = least(p_sub, r.host) and f.b = greatest(p_sub, r.host) and f.state = 'blocked') then return jsonb_build_object('no', 'removed'); end if;
  select * into m from public.live_members where code = p_code and sub = p_sub;
  if found and m.removed then return jsonb_build_object('no', 'removed'); end if;
  if not found or m.left_at is not null then
    if (select count(*) from public.live_members where code = p_code and left_at is null and not removed) >= r.cap then return jsonb_build_object('no', 'full', 'cap', r.cap); end if;
    perform public.leaderboard_row(p_sub);
    insert into public.live_members (code, sub, mid) values (p_code, p_sub, p_mid) on conflict (code, sub) do update set left_at = null, joined_at = now() returning * into m;
  end if;
  delete from public.live_invites where code = p_code and to_sub = p_sub;
  return jsonb_build_object('code', r.code, 'topic', r.topic, 'secret', r.secret, 'pub', r.pub, 'title', r.title, 'mid', m.mid, 'host', public.live_face(r.host), 'me', public.live_face(p_sub));
end $$;

create function public.live_leave(p_sub text, p_code text) returns void language sql set search_path = '' as $$
  update public.live_members set left_at = now() where code = p_code and sub = p_sub and left_at is null
$$;

create function public.live_beat(p_sub text, p_code text) returns jsonb language plpgsql set search_path = '' as $$
begin
  update public.live_rooms set beat_at = now() where code = p_code and host = p_sub and ended_at is null;
  if not found then return null; end if;
  return public.live_people(p_code);
end $$;

create function public.live_end(p_sub text, p_code text) returns void language sql set search_path = '' as $$
  update public.live_rooms set ended_at = now() where code = p_code and host = p_sub and ended_at is null
$$;

-- Out, and the locks are changed: the one removed holds a key that opens nothing any more.
create function public.live_remove(p_sub text, p_code text, p_mid text, p_topic text, p_secret text) returns jsonb language plpgsql set search_path = '' as $$
begin
  perform 1 from public.live_rooms where code = p_code and host = p_sub and ended_at is null for update;
  if not found then return null; end if;
  update public.live_members set removed = true, left_at = coalesce(left_at, now()) where code = p_code and mid = p_mid;
  if not found then return null; end if;
  update public.live_rooms set topic = p_topic, secret = p_secret where code = p_code;
  return jsonb_build_object('topic', p_topic, 'secret', p_secret, 'people', public.live_people(p_code));
end $$;

-- ---- friends ----
create function public.social_online(p_sub text) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.social_profiles where sub = p_sub and shown and seen_at > now() - interval '5 minutes')
$$;

-- Students to get to know: seen in the last week, in the same age group (at school: within two grades), with a subject or a grade in common, and no history
-- between the two. Who is online now comes first, then who has most in common.
create function public.social_find(p_sub text, p_max integer) returns jsonb language plpgsql stable set search_path = '' as $$
declare me public.social_profiles;
begin
  select * into me from public.social_profiles where sub = p_sub;
  if not found or not me.shown then return jsonb_build_object('on', false, 'list', '[]'::jsonb); end if;
  if me.hidden then return jsonb_build_object('on', true, 'list', '[]'::jsonb); end if;
  return jsonb_build_object('on', true, 'list', coalesce((select jsonb_agg(public.live_face(x.sub) || jsonb_build_object('online', x.online, 'same', to_jsonb(x.same), 'grade', x.same_grade) order by x.online desc, cardinality(x.same) desc, x.same_grade desc, x.seen_at desc)
    from (select q.* from (
      select p.sub, p.seen_at, p.seen_at > now() - interval '5 minutes' as online, me.band = 'school' and p.grade = me.grade as same_grade, array(select unnest(p.subjects) intersect select unnest(me.subjects) order by 1) as same
      from public.social_profiles p where p.shown and not p.hidden and p.band = me.band and p.sub <> p_sub and p.seen_at > now() - interval '7 days'
        and (me.band = 'adult' or abs(p.grade - me.grade) <= 2)
        and not exists (select 1 from public.friends f where f.a = least(p.sub, p_sub) and f.b = greatest(p.sub, p_sub))) q
      where (cardinality(q.same) > 0 or q.same_grade) and exists (select 1 from public.leaderboard l where l.sub = q.sub)
      order by q.online desc, cardinality(q.same) desc, q.same_grade desc, q.seen_at desc limit least(p_max, 30)) x), '[]'::jsonb));
end $$;

-- The student's own choice to be seen, and what they study. At school without a grade there is nobody to match, so they are not shown.
create function public.social_show(p_sub text, p_shown boolean, p_band text, p_grade integer, p_subjects text[]) returns void language sql set search_path = '' as $$
  insert into public.social_profiles (sub, shown, band, grade, subjects) values (p_sub, p_shown and (p_band = 'adult' or p_grade is not null), p_band, case when p_band = 'school' then p_grade end, p_subjects)
    on conflict (sub) do update set shown = excluded.shown, band = excluded.band, grade = excluded.grade, subjects = excluded.subjects, seen_at = now()
$$;
create function public.social_here(p_sub text) returns void language sql set search_path = '' as $$
  update public.social_profiles set seen_at = now() where sub = p_sub and shown
$$;

create function public.friends_view(p_sub text) returns jsonb language plpgsql set search_path = '' as $$
begin
  perform public.leaderboard_row(p_sub);                                         -- everyone has a username friends can add them by
  return (with mine as (select case when a = p_sub then b else a end as who, state, asked_by, at from public.friends where (a = p_sub or b = p_sub) and state not in ('blocked', 'closed'))
  select jsonb_build_object(
    'me', public.live_face(p_sub),
    'friends', coalesce((select jsonb_agg(public.live_face(who) || jsonb_build_object('online', public.social_online(who)) order by public.social_online(who) desc, at desc) from mine where state = 'friends' and public.live_face(who) is not null), '[]'::jsonb),
    'asks',    coalesce((select jsonb_agg(public.live_face(who) order by at desc) from mine where state = 'asked' and asked_by <> p_sub and public.live_face(who) is not null), '[]'::jsonb),
    'sent',    coalesce((select jsonb_agg(public.live_face(who) order by at desc) from mine where state in ('asked', 'declined') and asked_by = p_sub and public.live_face(who) is not null), '[]'::jsonb),
    'invites', coalesce((select jsonb_agg(jsonb_build_object('code', r.code, 'title', r.title, 'from', public.live_face(r.host)) order by i.sent_at desc)
                 from public.live_invites i join public.live_rooms r on r.code = i.code where i.to_sub = p_sub and not i.no_thanks and public.live_open(r)), '[]'::jsonb),
    'near', public.social_find(p_sub, 12)));
end $$;

create function public.friend_ask(p_sub text, p_name text) returns jsonb language plpgsql set search_path = '' as $$
declare o text; f public.friends;
begin
  perform public.leaderboard_row(p_sub);
  select sub into o from public.leaderboard where lower(username) = lower(p_name);
  if o is null then return jsonb_build_object('say', 'none'); end if;
  if o = p_sub then return jsonb_build_object('say', 'self'); end if;
  select * into f from public.friends where a = least(p_sub, o) and b = greatest(p_sub, o) for update;
  if found then
    if f.state = 'friends' then return jsonb_build_object('say', 'already'); end if;
    if f.state = 'blocked' then return jsonb_build_object('say', case when f.asked_by = p_sub then 'blocked' else 'sent' end); end if;   -- someone who was blocked is not told so
    if f.state in ('declined', 'closed') then                                                         -- turned down before: only the one who said no can open it again
      if f.asked_by = p_sub then update public.friends set state = 'declined' where a = f.a and b = f.b; return jsonb_build_object('say', 'sent'); end if;
      update public.friends set state = 'asked', asked_by = p_sub, at = now() where a = f.a and b = f.b; return jsonb_build_object('say', 'sent', 'to', o);
    end if;
    if f.asked_by = p_sub then return jsonb_build_object('say', 'sent'); end if;
    update public.friends set state = 'friends', at = now() where a = f.a and b = f.b;                 -- both asked: that is a yes
    return jsonb_build_object('say', 'friends', 'to', o);
  end if;
  if (select count(*) from public.friends where asked_by = p_sub and state = 'asked') >= 20 or (select count(*) from public.friends where (a = p_sub or b = p_sub) and state = 'friends') >= 200 then
    return jsonb_build_object('say', 'many'); end if;
  insert into public.friends (a, b, state, asked_by) values (least(p_sub, o), greatest(p_sub, o), 'asked', p_sub);
  return jsonb_build_object('say', 'sent', 'to', o);
end $$;

-- p_what: yes, no (they can't ask again), remove (ends the friendship or takes the question back), block, report (blocks, and the owner is told)
create function public.friend_set(p_sub text, p_name text, p_what text) returns jsonb language plpgsql set search_path = '' as $$
declare o text; f public.friends;
begin
  select sub into o from public.leaderboard where lower(username) = lower(p_name);
  if o is null or o = p_sub then return jsonb_build_object('say', 'none'); end if;
  if p_what in ('block', 'report') then
    if p_what = 'report' then
      insert into public.social_reports (about, by) values (o, p_sub) on conflict do nothing;
      update public.social_profiles set hidden = true where sub = o and (select count(*) from public.social_reports where about = o) >= 3;
    end if;
    insert into public.friends (a, b, state, asked_by) values (least(p_sub, o), greatest(p_sub, o), 'blocked', p_sub)
      on conflict (a, b) do update set state = 'blocked', asked_by = p_sub, at = now() where public.friends.state <> 'blocked';
    delete from public.live_invites i using public.live_rooms r where r.code = i.code and (i.to_sub = p_sub and r.host = o or i.to_sub = o and r.host = p_sub);
    return jsonb_build_object('say', 'ok', 'reports', (select count(*) from public.social_reports where about = o));
  end if;
  select * into f from public.friends where a = least(p_sub, o) and b = greatest(p_sub, o) for update;
  if not found or f.state = 'blocked' and f.asked_by <> p_sub then return jsonb_build_object('say', 'none'); end if;
  if p_what = 'yes' then
    if f.state <> 'asked' or f.asked_by = p_sub then return jsonb_build_object('say', 'none'); end if;
    update public.friends set state = 'friends', at = now() where a = f.a and b = f.b;
    return jsonb_build_object('say', 'friends', 'to', o);
  end if;
  if p_what = 'no' and f.state = 'asked' and f.asked_by <> p_sub then update public.friends set state = 'declined', at = now() where a = f.a and b = f.b; return jsonb_build_object('say', 'ok'); end if;
  if f.state in ('declined', 'closed') and f.asked_by = p_sub then update public.friends set state = 'closed' where a = f.a and b = f.b; return jsonb_build_object('say', 'ok'); end if;
  delete from public.friends where a = f.a and b = f.b;
  return jsonb_build_object('say', 'ok');
end $$;

-- A friend is asked into the room that is open now. Gives back who to tell.
create function public.live_invite(p_sub text, p_code text, p_name text) returns jsonb language plpgsql set search_path = '' as $$
declare r public.live_rooms; o text;
begin
  select * into r from public.live_rooms where code = p_code and host = p_sub;
  if not found or not public.live_open(r) then return jsonb_build_object('say', 'gone'); end if;
  select l.sub into o from public.leaderboard l join public.friends f on f.a = least(p_sub, l.sub) and f.b = greatest(p_sub, l.sub) and f.state = 'friends' where lower(l.username) = lower(p_name);
  if o is null then return jsonb_build_object('say', 'none'); end if;
  if exists (select 1 from public.live_members where code = p_code and sub = o and removed) then return jsonb_build_object('say', 'none'); end if;
  if exists (select 1 from public.live_invites where code = p_code and to_sub = o and sent_at > now() - interval '1 minute') then return jsonb_build_object('say', 'ok'); end if;
  insert into public.live_invites (code, to_sub) values (p_code, o) on conflict (code, to_sub) do update set sent_at = now(), no_thanks = false;
  return jsonb_build_object('say', 'ok', 'to', o, 'from', (public.live_face(p_sub)) ->> 'name', 'title', r.title);
end $$;

create function public.live_no_thanks(p_sub text, p_code text) returns void language sql set search_path = '' as $$
  update public.live_invites set no_thanks = true where code = p_code and to_sub = p_sub
$$;

-- account deleted, or its id changed
create function public.live_forget(p_sub text) returns void language sql set search_path = '' as $$
  delete from public.live_rooms where host = p_sub; delete from public.live_members where sub = p_sub; delete from public.live_invites where to_sub = p_sub; delete from public.friends where a = p_sub or b = p_sub;
  delete from public.social_profiles where sub = p_sub; delete from public.social_reports where about = p_sub or by = p_sub;
$$;

-- An email account that became a Google account keeps its friends (see adoptEmailAccount in the worker).
create function public.live_move(p_from text, p_to text) returns void language sql set search_path = '' as $$
  insert into public.friends (a, b, state, asked_by, at)
    select least(o, p_to), greatest(o, p_to), state, case when asked_by = p_from then p_to else asked_by end, at
    from (select case when a = p_from then b else a end as o, state, asked_by, at from public.friends where a = p_from or b = p_from) x where o <> p_to
    on conflict (a, b) do nothing;
  insert into public.social_profiles (sub, shown, band, grade, subjects, seen_at, hidden) select p_to, shown, band, grade, subjects, seen_at, hidden from public.social_profiles where sub = p_from on conflict (sub) do nothing;
  select public.live_forget(p_from);
$$;

do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('live_face','live_open','live_people','live_start','live_peek','live_join','live_leave','live_beat','live_end','live_remove','friends_view','friend_ask','friend_set','live_invite','live_no_thanks','live_forget','live_move','live_tidy','social_online','social_find','social_show','social_here') loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated'; execute 'grant execute on function ' || f || ' to service_role';
  end loop;
end $$;
commit;
