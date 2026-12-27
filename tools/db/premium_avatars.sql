-- PREMIUM AVATARS (applied to Supabase as the migration "premium_avatars"; run after leaderboard_avatars.sql)
-- p1-p16 join a1-a24. The worker lets only Pro and Max students save one.
alter table public.leaderboard drop constraint leaderboard_avatar_check;
alter table public.leaderboard add constraint leaderboard_avatar_check check (avatar ~ '^(a([1-9]|1[0-9]|2[0-4])|p([1-9]|1[0-6]))$');
