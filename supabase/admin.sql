-- Masta Chess: admin panel (#admin). Run sekali dalam Supabase SQL Editor, lepas schema.sql. Selamat untuk run semula.
-- Admin log masuk dengan emel dan password sendiri (bukan no phone). Admin cuma nampak jumlah keseluruhan,
-- tiada no phone, nama atau username anak, ikut page Privasi.

-- Senarai admin. Tiada policy: tiada siapa boleh baca atau ubah terus, hanya melalui fungsi di bawah.
create table if not exists public.admins (
  uid uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where uid = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Admin pertama: hanya emel ni, dan hanya bila belum ada admin langsung. Lepas tu terkunci.
create or replace function public.claim_admin() returns boolean language plpgsql security definer set search_path = '' as $$
declare em text;
begin
  if auth.uid() is null then
    raise exception 'Belum log masuk' using errcode = '28000';
  end if;
  if exists (select 1 from public.admins) then
    return public.is_admin();
  end if;
  select lower(email) into em from auth.users where id = auth.uid();
  if em is distinct from 'sistemidaman@gmail.com' then
    raise exception 'Emel ni bukan emel admin' using errcode = '42501';
  end if;
  insert into public.admins (uid) values (auth.uid());
  return true;
end; $$;
revoke all on function public.claim_admin() from public, anon;
grant execute on function public.claim_admin() to authenticated;

-- Setting awam (sekarang: link group komuniti). Tiada policy: baca melalui public_settings(), tulis melalui admin_set_link().
create table if not exists public.settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
revoke all on public.settings from anon, authenticated;

create or replace function public.public_settings() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('community_link', coalesce((select value from public.settings where key = 'community_link'), ''));
$$;
revoke all on function public.public_settings() from public;
grant execute on function public.public_settings() to anon, authenticated;

create or replace function public.admin_set_link(u text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v text := btrim(coalesce(u, ''));
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;
  if v <> '' and (v !~ '^https://[^\s<>"'']+$' or length(v) > 300) then
    raise exception 'Link mesti mula dengan https:// dan tiada ruang' using errcode = '22023';
  end if;
  insert into public.settings (key, value, updated_at) values ('community_link', v, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  return public.public_settings();
end; $$;
revoke all on function public.admin_set_link(text) from public, anon;
grant execute on function public.admin_set_link(text) to authenticated;

-- Statistik. Data sebenar dalam fungsi dalaman (tiada grant, boleh semak dari SQL Editor),
-- dan admin_overview() semak admin dulu.
create or replace function public._admin_data() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
  res jsonb;
begin
  with
  p as (  -- akaun parent sahaja (emel sintetik dari login no phone), bukan akaun admin
    select u.id, (u.created_at at time zone 'Asia/Kuala_Lumpur')::date as d
    from auth.users u where u.email like '%@masta-chess.pages.dev'
  ),
  k as (
    select k.id, k.parent_id, (k.created_at at time zone 'Asia/Kuala_Lumpur')::date as d, k.summary as s, k.data
    from public.kids k
  ),
  act as (  -- hari anak betul-betul berlatih (puzzle, drill, game atau endgame), dari rekod harian dalam progress
    select k.id, e.key::date as day,
      coalesce((e.value->>'puz')::numeric, 0) as puz, coalesce((e.value->>'drill')::numeric, 0) as drill,
      coalesce((e.value->>'game')::numeric, 0) as game, coalesce((e.value->>'end')::numeric, 0) as eg
    from k, jsonb_each(case when jsonb_typeof(k.data->'days') = 'object' then k.data->'days' else '{}'::jsonb end) e
    where e.key ~ '^\d{4}-\d{2}-\d{2}$' and jsonb_typeof(e.value) = 'object'
  ),
  a as (select * from act where puz + drill + game + eg > 0),
  days as (select generate_series(today - 29, today, interval '1 day')::date as day),
  rated as (select (s->'pz'->>'r')::numeric as rt from k where coalesce((s->'pz'->>'n')::numeric, 0) > 0),
  per as (select p.id, count(k.id) as n from p left join k on k.parent_id = p.id group by p.id)
  select jsonb_build_object(
    'today', today,
    'parents', (select count(*) from p),
    'parents_7d', (select count(*) from p where d > today - 7),
    'parents_30d', (select count(*) from p where d > today - 30),
    'parents_nokid', (select count(*) from per where n = 0),
    'kids', (select count(*) from k),
    'kids_7d', (select count(*) from k where d > today - 7),
    'active', jsonb_build_object(
      'd1', (select count(distinct id) from a where day = today),
      'd7', (select count(distinct id) from a where day > today - 7),
      'd30', (select count(distinct id) from a where day > today - 30)),
    'by_day', (select jsonb_agg(jsonb_build_object(
        'd', days.day,
        'p', (select count(*) from p where p.d = days.day),
        'k', (select count(*) from k where k.d = days.day),
        'a', (select count(distinct id) from a where a.day = days.day)) order by days.day) from days),
    'use7', jsonb_build_object(
      'puz', (select count(distinct id) from a where day > today - 7 and puz > 0),
      'drill', (select count(distinct id) from a where day > today - 7 and drill > 0),
      'game', (select count(distinct id) from a where day > today - 7 and game > 0),
      'end', (select count(distinct id) from a where day > today - 7 and eg > 0)),
    'work7', jsonb_build_object(
      'puz', (select coalesce(sum(puz), 0) from a where day > today - 7),
      'drill', (select coalesce(sum(drill), 0) from a where day > today - 7),
      'game', (select coalesce(sum(game), 0) from a where day > today - 7),
      'end', (select coalesce(sum(eg), 0) from a where day > today - 7)),
    'sum', jsonb_build_object(
      'solved', (select coalesce(sum((s->'pz'->>'ok')::numeric), 0) from k),
      'lines', (select coalesce(sum((s->>'lines')::numeric), 0) from k),
      'games', (select coalesce(sum((s->>'games')::numeric), 0) from k),
      'eg', (select coalesce(sum((s->>'eg')::numeric), 0) from k)),
    'rating', jsonb_build_array(
      jsonb_build_object('b', 'Bawah 800', 'n', (select count(*) from rated where rt < 800)),
      jsonb_build_object('b', '800 hingga 999', 'n', (select count(*) from rated where rt >= 800 and rt < 1000)),
      jsonb_build_object('b', '1000 hingga 1199', 'n', (select count(*) from rated where rt >= 1000 and rt < 1200)),
      jsonb_build_object('b', '1200 hingga 1399', 'n', (select count(*) from rated where rt >= 1200 and rt < 1400)),
      jsonb_build_object('b', '1400 ke atas', 'n', (select count(*) from rated where rt >= 1400))),
    'kids_per_parent', jsonb_build_array(
      jsonb_build_object('n', '1 anak', 'c', (select count(*) from per where n = 1)),
      jsonb_build_object('n', '2 anak', 'c', (select count(*) from per where n = 2)),
      jsonb_build_object('n', '3 anak atau lebih', 'c', (select count(*) from per where n >= 3))),
    'link', coalesce((select value from public.settings where key = 'community_link'), '')
  ) into res;
  return res;
end; $$;
revoke all on function public._admin_data() from public, anon, authenticated;

create or replace function public.admin_overview() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;
  return public._admin_data();
end; $$;
revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;
