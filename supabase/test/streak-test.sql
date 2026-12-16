-- Ujian untuk supabase/streak.sql. Run melalui run.sh (Postgres tempatan, bukan Supabase).
\set ON_ERROR_STOP 1
create or replace function pg_temp.eq(name text, got anyelement, want anyelement) returns void language plpgsql as $$
begin
  if got is distinct from want then raise exception 'GAGAL %: dapat %, patut %', name, got, want; end if;
  raise notice 'lulus: %', name;
end; $$;
-- Jalankan sql sebagai parent u; pulang kod ralat (atau 'ok').
create or replace function pg_temp.err_as(u uuid, q text) returns text language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(u::text, ''), true);
  execute 'set local role authenticated';
  begin
    execute q;
  exception when others then
    execute 'reset role';
    return sqlstate;
  end;
  execute 'reset role';
  return 'ok';
end; $$;
create or replace function pg_temp.as_user(u uuid, q text) returns jsonb language plpgsql as $$
declare r jsonb;
begin
  perform set_config('request.jwt.claim.sub', u::text, true);
  execute 'set local role authenticated';
  execute 'select to_jsonb((' || q || '))' into r;
  execute 'reset role';
  return r;
end; $$;

begin;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', '601@masta-chess.pages.dev'),
  ('00000000-0000-0000-0000-0000000000a2', '602@masta-chess.pages.dev'),
  ('00000000-0000-0000-0000-0000000000a3', '603@masta-chess.pages.dev');

-- Pemain. w = minggu ni, p = minggu lepas.
create temp table wk as select public._week_start(public._my_today()) as w, public._week_start(public._my_today()) - 7 as p, public._my_today() as t;
grant select on wk to authenticated;
insert into public.kids (id, parent_id, username, summary)
select v.id::uuid, v.parent::uuid, v.u, jsonb_build_object('name', 'Nama Sebenar ' || v.u, 'sk', v.sk)
from wk, (values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000a1', 'aiman', jsonb_build_object('cur', 5, 'until', (select t from wk) + 1, 'w', (select w from wk), 'xp', 120, 'at', 1000, 'pw', (select p from wk), 'pxp', 300, 'pat', 5)),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-0000000000a2', 'balqis', jsonb_build_object('cur', 9, 'until', (select t from wk) - 1, 'w', (select w from wk), 'xp', 120, 'at', 900, 'pw', (select p from wk), 'pxp', 100, 'pat', 5)),
  ('10000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-0000000000a3', 'chong', jsonb_build_object('cur', 2, 'until', (select t from wk), 'w', (select w from wk), 'xp', 50, 'at', 1, 'pw', null, 'pxp', 0, 'pat', 0)),
  ('10000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-0000000000a1', 'danish', jsonb_build_object('cur', 1, 'until', (select t from wk), 'w', (select w from wk), 'xp', 999, 'at', 1)),
  ('10000000-0000-0000-0000-00000000000e', '00000000-0000-0000-0000-0000000000a2', 'ekin', jsonb_build_object('cur', 0, 'w', (select p from wk), 'xp', 70, 'at', 3, 'pw', null, 'pxp', 0)),
  ('10000000-0000-0000-0000-00000000000f', '00000000-0000-0000-0000-0000000000a3', 'farah', '{}'::jsonb)
) as v(id, parent, u, sk);

\set A '''10000000-0000-0000-0000-00000000000a'''
\set B '''10000000-0000-0000-0000-00000000000b'''
\set C '''10000000-0000-0000-0000-00000000000c'''
\set D '''10000000-0000-0000-0000-00000000000d'''
\set E '''10000000-0000-0000-0000-00000000000e'''
\set F '''10000000-0000-0000-0000-00000000000f'''
\set P1 '''00000000-0000-0000-0000-0000000000a1'''
\set P2 '''00000000-0000-0000-0000-0000000000a2'''
\set P3 '''00000000-0000-0000-0000-0000000000a3'''

-- Kod kawan
create temp table codes (kid uuid primary key, code text);
grant select, insert on codes to authenticated;
insert into codes select id, (pg_temp.as_user(parent_id, format('public.friend_code(%L)', id)))#>>'{}' from public.kids;
select pg_temp.eq('kod 8 aksara', (select bool_and(code ~ '^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$') from codes), true);
select pg_temp.eq('kod unik', (select count(distinct code) from codes), 6::bigint);
select pg_temp.eq('kod sama bila diminta lagi', (pg_temp.as_user(:P1, format('public.friend_code(%L)', :A::uuid)))#>>'{}', (select code from codes where kid = :A));
select pg_temp.eq('kod pemain orang lain ditolak', pg_temp.err_as(:P1, format('select public.friend_code(%L)', :B::uuid)), '42501');
select pg_temp.eq('belum log masuk ditolak', pg_temp.err_as(null, format('select public.friend_code(%L)', :A::uuid)), '28000');

-- Tambah kawan
select pg_temp.eq('A jemput B', (pg_temp.as_user(:P1, format('public.friend_add(%L, %L)', :A::uuid, (select code from codes where kid = :B))))#>>'{}', 'sent');
select pg_temp.eq('A jemput B lagi', (pg_temp.as_user(:P1, format('public.friend_add(%L, %L)', :A::uuid, lower((select code from codes where kid = :B)))))#>>'{}', 'sent');
select pg_temp.eq('B nampak jemputan masuk', (pg_temp.as_user(:P2, format('public.friend_list(%L)', :B::uuid)))->'friends'->0->>'status', 'in');
select pg_temp.eq('A nampak jemputan keluar', (pg_temp.as_user(:P1, format('public.friend_list(%L)', :A::uuid)))->'friends'->0->>'status', 'out');
select pg_temp.eq('A tak boleh terima jemputan sendiri', pg_temp.err_as(:P1, format('select public.friend_respond(%L, %L, true)', :A::uuid, :B::uuid)), 'P0002');
select pg_temp.eq('B terima', (pg_temp.as_user(:P2, format('public.friend_respond(%L, %L, true)', :B::uuid, :A::uuid)))#>>'{}', 'accepted');
select pg_temp.eq('dah kawan', (pg_temp.as_user(:P2, format('public.friend_add(%L, %L)', :B::uuid, (select code from codes where kid = :A))))#>>'{}', 'already');
select pg_temp.eq('kod sendiri ditolak', pg_temp.err_as(:P1, format('select public.friend_add(%L, %L)', :A::uuid, (select code from codes where kid = :A))), '22023');
select pg_temp.eq('kod salah', pg_temp.err_as(:P1, format('select public.friend_add(%L, %L)', :A::uuid, 'ZZZZZZZZ')), 'P0002');
select pg_temp.eq('guna pemain orang lain ditolak', pg_temp.err_as(:P2, format('select public.friend_add(%L, %L)', :A::uuid, (select code from codes where kid = :C))), '42501');
-- Dua-dua hantar: terus jadi kawan
select pg_temp.eq('C jemput A', (pg_temp.as_user(:P3, format('public.friend_add(%L, %L)', :C::uuid, (select code from codes where kid = :A))))#>>'{}', 'sent');
select pg_temp.eq('A guna kod C, terus kawan', (pg_temp.as_user(:P1, format('public.friend_add(%L, %L)', :A::uuid, (select code from codes where kid = :C))))#>>'{}', 'accepted');
-- E jemput A, A terima; F jemput A, A tolak
select pg_temp.as_user(:P2, format('public.friend_add(%L, %L)', :E::uuid, (select code from codes where kid = :A)));
select pg_temp.as_user(:P1, format('public.friend_respond(%L, %L, true)', :A::uuid, :E::uuid));
select pg_temp.as_user(:P3, format('public.friend_add(%L, %L)', :F::uuid, (select code from codes where kid = :A)));
select pg_temp.eq('A tolak F', (pg_temp.as_user(:P1, format('public.friend_respond(%L, %L, false)', :A::uuid, :F::uuid)))#>>'{}', 'declined');
select pg_temp.eq('F dah tiada dalam senarai A', (select count(*) from jsonb_array_elements(pg_temp.as_user(:P1, format('public.friend_list(%L)', :A::uuid))->'friends') e where e->>'user' = 'farah'), 0::bigint);

-- Ranking A: kawan B, C, E. D (adik beradik, bukan kawan) tak masuk.
create temp table bd as select pg_temp.as_user(:P1, format('public.friend_board(%L)', :A::uuid)) as j;
select pg_temp.eq('ranking: susunan', (select string_agg(e->>'user', ',' order by o) from bd, jsonb_array_elements(j->'rows') with ordinality t(e, o)), 'balqis,aiman,chong,ekin');
select pg_temp.eq('ranking: sama XP, capai dulu di atas', (select string_agg(coalesce(e->>'rank', '-'), ',' order by o) from bd, jsonb_array_elements(j->'rows') with ordinality t(e, o)), '1,2,3,-');
select pg_temp.eq('ranking: XP minggu lepas tak dikira minggu ni', (select (e->>'xp')::int from bd, jsonb_array_elements(j->'rows') e where e->>'user' = 'ekin'), 0);
select pg_temp.eq('ranking: tanda diri sendiri', (select e->>'user' from bd, jsonb_array_elements(j->'rows') e where (e->>'me')::boolean), 'aiman');
select pg_temp.eq('ranking: streak hidup', (select (e->>'streak')::int from bd, jsonb_array_elements(j->'rows') e where e->>'user' = 'aiman'), 5);
select pg_temp.eq('ranking: streak mati (until semalam)', (select (e->>'streak')::int from bd, jsonb_array_elements(j->'rows') e where e->>'user' = 'balqis'), 0);
select pg_temp.eq('ranking: nama sebenar tak dihantar', (select j::text like '%Nama Sebenar%' from bd), false);
select pg_temp.eq('minggu lepas: A tempat 1', (select (j->'prev'->>'rank')::int from bd), 1);
select pg_temp.eq('minggu lepas: 3 pemain ada XP', (select (j->'prev'->>'players')::int from bd), 3);
select pg_temp.eq('bilangan kawan', (select (j->>'friends')::int from bd), 3);
select pg_temp.eq('minggu Isnin', (select (j->>'week')::date from bd), (select w from wk));

-- Parent sorok C dari ranking
update public.kids set board_on = false where id = :C;
select pg_temp.eq('C disorok dari ranking A', (select count(*) from jsonb_array_elements(pg_temp.as_user(:P1, format('public.friend_board(%L)', :A::uuid))->'rows') e where e->>'user' = 'chong'), 0::bigint);
select pg_temp.eq('C sendiri nampak off', (pg_temp.as_user(:P3, format('public.friend_board(%L)', :C::uuid)))->>'off', 'true');
update public.kids set board_on = true where id = :C;

-- Buang kawan: hilang dari dua-dua pihak
select pg_temp.as_user(:P2, format('public.friend_remove(%L, %L)', :B::uuid, :A::uuid));
select pg_temp.eq('B tiada dalam ranking A', (select count(*) from jsonb_array_elements(pg_temp.as_user(:P1, format('public.friend_board(%L)', :A::uuid))->'rows') e where e->>'user' = 'balqis'), 0::bigint);
select pg_temp.eq('A tiada dalam ranking B', (select string_agg(e->>'user', ',') from jsonb_array_elements(pg_temp.as_user(:P2, format('public.friend_board(%L)', :B::uuid))->'rows') e), 'balqis');

-- XP pelik dihadkan 2100
update public.kids set summary = jsonb_set(summary, '{sk,xp}', '999999') where id = :C;
select pg_temp.eq('had XP', (select (e->>'xp')::int from jsonb_array_elements(pg_temp.as_user(:P1, format('public.friend_board(%L)', :A::uuid))->'rows') e where e->>'user' = 'chong'), 2100);
update public.kids set summary = jsonb_set(summary, '{sk,xp}', '"abc"') where id = :C;
select pg_temp.eq('XP bukan nombor = 0', (select (e->>'xp')::int from jsonb_array_elements(pg_temp.as_user(:P1, format('public.friend_board(%L)', :A::uuid))->'rows') e where e->>'user' = 'chong'), 0);

-- Akses terus ke jadual dan fungsi dalaman ditolak
select pg_temp.eq('baca friendships terus ditolak', pg_temp.err_as(:P1, 'select * from public.friendships'), '42501');
select pg_temp.eq('fungsi dalaman ditolak', pg_temp.err_as(:P1, format('select public._board(%L, current_date)', :A::uuid)), '42501');
select pg_temp.eq('anon tak boleh guna ranking', (select has_function_privilege('anon', 'public.friend_board(uuid)', 'execute')), false);

-- Padam pemain: kawan dia hilang sekali
delete from public.kids where id = :E;
select pg_temp.eq('padam pemain buang persahabatan', (select count(*) from public.friendships where a = :E or b = :E), 0::bigint);

-- _week_start: Isnin hingga Ahad
select pg_temp.eq('minggu Ahad', public._week_start('2026-12-20'), '2026-12-14'::date);
select pg_temp.eq('minggu Isnin', public._week_start('2026-12-14'), '2026-12-14'::date);
rollback;
