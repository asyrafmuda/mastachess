-- Ujian untuk supabase/vs.sql (VS, game live dengan kawan). Run melalui run.sh (Postgres tempatan, bukan Supabase).
\set ON_ERROR_STOP 1
create or replace function pg_temp.eq(name text, got anyelement, want anyelement) returns void language plpgsql as $$
begin
  if got is distinct from want then raise exception 'GAGAL %: dapat %, patut %', name, got, want; end if;
  raise notice 'lulus: %', name;
end; $$;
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

-- Jam palsu: ujian kawal masa server.
create table public.t_now (t timestamptz not null);
insert into public.t_now values ('2026-12-16 10:00:00+08');
create or replace function public._vs_now() returns timestamptz language sql stable set search_path = '' as $$ select t from public.t_now $$;
create or replace function pg_temp.at(s numeric) returns void language sql as $$ update public.t_now set t = '2026-12-16 10:00:00+08'::timestamptz + make_interval(secs => s) $$;

begin;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', '601@masta-chess.pages.dev'),
  ('00000000-0000-0000-0000-0000000000a2', '602@masta-chess.pages.dev'),
  ('00000000-0000-0000-0000-0000000000a3', '603@masta-chess.pages.dev');
insert into public.kids (id, parent_id, username) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000a1', 'aiman'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-0000000000a2', 'balqis'),
  ('10000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-0000000000a3', 'chong'),
  ('10000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-0000000000a1', 'danish');
\set A '''10000000-0000-0000-0000-00000000000a'''
\set B '''10000000-0000-0000-0000-00000000000b'''
\set C '''10000000-0000-0000-0000-00000000000c'''
\set D '''10000000-0000-0000-0000-00000000000d'''
\set P1 '''00000000-0000-0000-0000-0000000000a1'''
\set P2 '''00000000-0000-0000-0000-0000000000a2'''
\set P3 '''00000000-0000-0000-0000-0000000000a3'''
-- A dan B kawan. A jemput C (belum diterima). A dan D adik-beradik (akaun sama), kawan.
insert into public.friendships (a, b, status, requested_by) values
  (:A, :B, 'accepted', :A), (:A, :C, 'pending', :A), (:A, :D, 'accepted', :A);

-- ── Cabar ──
select pg_temp.eq('belum log masuk ditolak', pg_temp.err_as(null, format('select public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)), '28000');
select pg_temp.eq('pemain akaun lain ditolak', pg_temp.err_as(:P2, format('select public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)), '42501');
select pg_temp.eq('bukan kawan (jemputan belum diterima) ditolak', pg_temp.err_as(:P1, format('select public.vs_challenge(%L, %L, 5)', :A::uuid, :C::uuid)), '42501');
select pg_temp.eq('orang asing ditolak', pg_temp.err_as(:P3, format('select public.vs_challenge(%L, %L, 5)', :C::uuid, :B::uuid)), '42501');
select pg_temp.eq('cabar diri sendiri ditolak', pg_temp.err_as(:P1, format('select public.vs_challenge(%L, %L, 5)', :A::uuid, :A::uuid)), '42501');
select pg_temp.eq('jam 7 minit ditolak', pg_temp.err_as(:P1, format('select public.vs_challenge(%L, %L, 7)', :A::uuid, :B::uuid)), '22023');
select pg_temp.eq('anon tak boleh panggil', pg_temp.err_as(null, 'set local role anon; select public.vs_list(''10000000-0000-0000-0000-00000000000a'')'), '42501');
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g1 \gset
select pg_temp.eq('cabaran pending', (select status from public.vs_games where id = :'g1'), 'pending');
select pg_temp.eq('jam 5 minit', (select w_ms || '/' || b_ms from public.vs_games where id = :'g1'), '300000/300000');
select pg_temp.eq('cabar dua kali ditolak', pg_temp.err_as(:P1, format('select public.vs_challenge(%L, %L, 10)', :A::uuid, :B::uuid)), 'P0001');
select pg_temp.eq('B pun tak boleh cabar A bila dah ada cabaran', pg_temp.err_as(:P2, format('select public.vs_challenge(%L, %L, 10)', :B::uuid, :A::uuid)), 'P0001');
select pg_temp.eq('pencabar tak boleh terima sendiri', pg_temp.err_as(:P1, format('select public.vs_respond(%L, %L, true)', :A::uuid, :'g1')), 'P0002');
select pg_temp.eq('C tak boleh tengok game A dan B', pg_temp.err_as(:P3, format('select public.vs_get(%L, %L, true)', :C::uuid, :'g1')), 'P0002');
select pg_temp.eq('B nampak cabaran dalam senarai', (pg_temp.as_user(:P2, format('public.vs_list(%L)', :B::uuid)))#>>'{games,0,status}', 'pending');
select pg_temp.eq('senarai kawan B (A sahaja)', (pg_temp.as_user(:P2, format('public.vs_list(%L)', :B::uuid)))#>>'{friends,0,user}', 'aiman');
select pg_temp.eq('senarai kawan A tak ada C (belum terima)', jsonb_array_length((pg_temp.as_user(:P1, format('public.vs_list(%L)', :A::uuid)))->'friends'), 2);

-- RLS: baca terus jadual cuma game anak sendiri, ubah terus tak boleh.
select pg_temp.eq('P2 nampak game anak dia', (pg_temp.as_user(:P2, 'select count(*) from public.vs_games'))::int, 1);
select pg_temp.eq('P3 tak nampak game orang', (pg_temp.as_user(:P3, 'select count(*) from public.vs_games'))::int, 0);
select pg_temp.eq('ubah terus ditolak', pg_temp.err_as(:P1, format('update public.vs_games set result = %L where id = %L', '1-0', :'g1')), '42501');
select pg_temp.eq('vs_seen tak boleh dibaca', pg_temp.err_as(:P1, 'select * from public.vs_seen'), '42501');
select pg_temp.eq('fungsi dalaman tak boleh dipanggil', pg_temp.err_as(:P1, format('select public._vs_end(%L, %L, %L)', :'g1', '1-0', 'x')), '42501');
select pg_temp.eq('enjin tak boleh dipanggil', pg_temp.err_as(:P1, 'select public._cx_moves(''8/8/8/8/8/8/8/K6k w - - 0 1'')'), '42501');

-- ── Terima. Warna rawak: cari siapa putih. ──
select pg_temp.at(5);
select (pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, true)', :B::uuid, :'g1')))->>'status' as st \gset
select pg_temp.eq('terima: game aktif', :'st'::text, 'active');
select case when white = :A then :P1 else :P2 end as wp, white as wk, case when black = :A then :P1 else :P2 end as bp, black as bk
  from public.vs_games where id = :'g1' \gset
-- Pencabar A ping 5 saat lalu (masa cabar), jadi ada. B baru terima, jadi ada. Game live.
select pg_temp.eq('dua-dua ada: live', (select mode from public.vs_games where id = :'g1'), 'live');
select pg_temp.eq('lawan ada (putih nampak hitam)', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, false)', :'wk', :'g1')))->>'opp_here', 'true');
select pg_temp.eq('lawan ada (hitam nampak putih)', (pg_temp.as_user(:'bp', format('public.vs_get(%L, %L, false)', :'bk', :'g1')))->>'opp_here', 'true');
select pg_temp.eq('me betul', (pg_temp.as_user(:'bp', format('public.vs_get(%L, %L, false)', :'bk', :'g1')))->>'me', 'b');

-- ── Move ──
select pg_temp.eq('hitam jalan dulu ditolak', pg_temp.err_as(:'bp', format('select public.vs_move(%L, %L, %L, 0)', :'bk', :'g1', 'e7e5')), 'P0001');
select pg_temp.eq('move haram ditolak', pg_temp.err_as(:'wp', format('select public.vs_move(%L, %L, %L, 0)', :'wk', :'g1', 'e2e5')), '22023');
select pg_temp.eq('teks pelik ditolak', pg_temp.err_as(:'wp', format('select public.vs_move(%L, %L, %L, 0)', :'wk', :'g1', 'e2e4; drop table x')), '22023');
select pg_temp.eq('ply lama ditolak', pg_temp.err_as(:'wp', format('select public.vs_move(%L, %L, %L, 3)', :'wk', :'g1', 'e2e4')), 'P0001');
select pg_temp.eq('belum ada move: tak boleh tawar seri', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, true)', :'wk', :'g1')))->>'can_offer', 'false');
select pg_temp.at(15); -- putih guna 10 saat
select pg_temp.eq('putih jalan e4', (pg_temp.as_user(:'wp', format('public.vs_move(%L, %L, %L, 0)', :'wk', :'g1', 'E2E4 ')))->>'moves', 'e2e4');
select pg_temp.eq('jam putih tolak 10 saat', (select w_ms from public.vs_games where id = :'g1'), 290000);
select pg_temp.eq('fen lepas e4', (select fen from public.vs_games where id = :'g1'), 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
select pg_temp.eq('move sama dihantar dua kali ditolak', pg_temp.err_as(:'wp', format('select public.vs_move(%L, %L, %L, 0)', :'wk', :'g1', 'e2e4')), 'P0001');

-- Hitam tutup app (ping terakhir masa terima, saat 5). Selepas 30 saat tanpa ping, game jadi santai.
select pg_temp.at(40);
select pg_temp.eq('hitam takde ping 35 saat: santai', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, true)', :'wk', :'g1')))->>'mode', 'santai');
-- Jam hitam dikira sampai ping terakhir dia (saat 5), tapi giliran dia mula saat 15: tiada masa dipotong.
select pg_temp.eq('jam hitam tak dipotong masa dia takde', (select b_ms from public.vs_games where id = :'g1'), 300000);
select pg_temp.eq('putih nampak lawan takde', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, true)', :'wk', :'g1')))->>'opp_here', 'false');
-- Sejam kemudian hitam buka app: dua-dua ada, jadi live semula. Jam mula dari sekarang.
select pg_temp.at(3600);
select pg_temp.eq('putih masih ping', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, true)', :'wk', :'g1')))->>'mode', 'santai');
select pg_temp.eq('hitam buka: live semula', (pg_temp.as_user(:'bp', format('public.vs_get(%L, %L, true)', :'bk', :'g1')))->>'mode', 'live');
select pg_temp.at(3603);
select pg_temp.eq('hitam jalan e5 (3 saat)', (pg_temp.as_user(:'bp', format('public.vs_move(%L, %L, %L, 1)', :'bk', :'g1', 'e7e5')))->>'ply', '2');
select pg_temp.eq('jam hitam tolak 3 saat', (select b_ms from public.vs_games where id = :'g1'), 297000);
select pg_temp.eq('lepas 2 ply: boleh tawar seri', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, true)', :'wk', :'g1')))->>'can_offer', 'true');
select pg_temp.eq('lepas 2 ply: tak boleh batal', pg_temp.err_as(:'wp', format('select public.vs_cancel(%L, %L)', :'wk', :'g1')), 'P0001');

-- ── Seri ──
select pg_temp.eq('putih tawar seri', (pg_temp.as_user(:'wp', format('public.vs_draw(%L, %L, %L)', :'wk', :'g1', 'offer')))->>'offer', 'w');
select pg_temp.eq('tawar lagi ditolak', pg_temp.err_as(:'wp', format('select public.vs_draw(%L, %L, %L)', :'wk', :'g1', 'offer')), 'P0001');
select pg_temp.eq('putih tak boleh terima tawaran sendiri', pg_temp.err_as(:'wp', format('select public.vs_draw(%L, %L, %L)', :'wk', :'g1', 'accept')), 'P0002');
select pg_temp.eq('hitam tolak', (pg_temp.as_user(:'bp', format('public.vs_draw(%L, %L, %L)', :'bk', :'g1', 'decline')))->>'offer', null);
select pg_temp.eq('putih tak boleh tawar lagi terus', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, true)', :'wk', :'g1')))->>'can_offer', 'false');
select pg_temp.at(3605);
select pg_temp.eq('putih Nf3', (pg_temp.as_user(:'wp', format('public.vs_move(%L, %L, %L, 2)', :'wk', :'g1', 'g1f3')))->>'ply', '3');
select pg_temp.eq('hitam tawar seri masa giliran dia', (pg_temp.as_user(:'bp', format('public.vs_draw(%L, %L, %L)', :'bk', :'g1', 'offer')))->>'offer', 'b');
select pg_temp.eq('hitam jalan: tawaran dia kekal', (pg_temp.as_user(:'bp', format('public.vs_move(%L, %L, %L, 3)', :'bk', :'g1', 'b8c6')))->>'offer', 'b');
select pg_temp.eq('putih jalan: tawaran hitam hilang (tolak senyap)', (pg_temp.as_user(:'wp', format('public.vs_move(%L, %L, %L, 4)', :'wk', :'g1', 'f1c4')))->>'offer', null);
select pg_temp.eq('putih boleh tawar sekarang (ply 5)', (pg_temp.as_user(:'wp', format('public.vs_draw(%L, %L, %L)', :'wk', :'g1', 'offer')))->>'offer', 'w');

-- ── Emoji ──
select pg_temp.eq('emoji GG', (pg_temp.as_user(:'bp', format('public.vs_emoji(%L, %L, %L)', :'bk', :'g1', 'gg')))#>>'{emo,b,e}', 'gg');
select pg_temp.eq('emoji cepat sangat ditolak', pg_temp.err_as(:'bp', format('select public.vs_emoji(%L, %L, %L)', :'bk', :'g1', 'up')), 'P0001');
select pg_temp.eq('teks bebas ditolak', pg_temp.err_as(:'bp', format('select public.vs_emoji(%L, %L, %L)', :'bk', :'g1', 'hai awak')), '22023');
select pg_temp.at(3608);
select pg_temp.eq('emoji kedua, n naik', (pg_temp.as_user(:'bp', format('public.vs_emoji(%L, %L, %L)', :'bk', :'g1', 'wow')))#>>'{emo,b,n}', '2');

-- ── Hitam terima seri ──
select pg_temp.eq('hitam terima seri', (pg_temp.as_user(:'bp', format('public.vs_draw(%L, %L, %L)', :'bk', :'g1', 'accept')))->>'result', '1/2-1/2');
select pg_temp.eq('sebab: setuju', (select reason || '/' || status from public.vs_games where id = :'g1'), 'setuju/over');
select pg_temp.eq('move lepas habis ditolak', pg_temp.err_as(:'bp', format('select public.vs_move(%L, %L, %L, 5)', :'bk', :'g1', 'g8f6')), 'P0001');
select pg_temp.eq('menyerah lepas habis ditolak', pg_temp.err_as(:'bp', format('select public.vs_resign(%L, %L)', :'bk', :'g1')), 'P0001');
select pg_temp.eq('game habis dalam senarai', (pg_temp.as_user(:P1, format('public.vs_list(%L)', :A::uuid)))#>>'{games,0,result}', '1/2-1/2');

-- ── Game 2: checkmate (fool's mate), 10 minit ──
select pg_temp.at(4000);
select (pg_temp.as_user(:P2, format('public.vs_challenge(%L, %L, 10)', :B::uuid, :A::uuid)))->>'id' as g2 \gset
select pg_temp.eq('A terima cabaran B', (pg_temp.as_user(:P1, format('public.vs_respond(%L, %L, true)', :A::uuid, :'g2')))->>'mins', '10');
select case when white = :A then :P1 else :P2 end as wp, white as wk, case when black = :A then :P1 else :P2 end as bp, black as bk
  from public.vs_games where id = :'g2' \gset
select pg_temp.as_user(:'wp', format('public.vs_move(%L, %L, %L, 0)', :'wk', :'g2', 'f2f3')) is not null;
select pg_temp.as_user(:'bp', format('public.vs_move(%L, %L, %L, 1)', :'bk', :'g2', 'e7e5')) is not null;
select pg_temp.as_user(:'wp', format('public.vs_move(%L, %L, %L, 2)', :'wk', :'g2', 'g2g4')) is not null;
select pg_temp.eq('Qh4#: hitam menang', (pg_temp.as_user(:'bp', format('public.vs_move(%L, %L, %L, 3)', :'bk', :'g2', 'd8h4')))->>'result', '0-1');
select pg_temp.eq('sebab: mat', (select reason from public.vs_games where id = :'g2'), 'mat');

-- ── Game 3: masa habis, menyerah, batal ──
select pg_temp.at(5000);
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g3 \gset
select pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, true)', :B::uuid, :'g3')) is not null;
select case when white = :A then :P1 else :P2 end as wp, white as wk, case when black = :A then :P1 else :P2 end as bp, black as bk
  from public.vs_games where id = :'g3' \gset
select pg_temp.eq('batal sebelum move boleh', (pg_temp.as_user(:'bp', format('public.vs_cancel(%L, %L)', :'bk', :'g3')))->>'reason', 'batal');
select pg_temp.eq('batal: tiada keputusan', (select result from public.vs_games where id = :'g3'), null);
select pg_temp.eq('game batal tak masuk senarai', (pg_temp.as_user(:P1, format('public.vs_list(%L)', :A::uuid)))->'games' @> format('[{"id":"%s"}]', :'g3')::jsonb, false);

select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g4 \gset
select pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, true)', :B::uuid, :'g4')) is not null;
select case when white = :A then :P1 else :P2 end as wp, white as wk, case when black = :A then :P1 else :P2 end as bp, black as bk
  from public.vs_games where id = :'g4' \gset
select pg_temp.at(5010);
select pg_temp.as_user(:'wp', format('public.vs_move(%L, %L, %L, 0)', :'wk', :'g4', 'e2e4')) is not null;
-- Hitam ada (ping setiap 10 saat) tapi tak jalan: jam habis lepas 300 saat.
select pg_temp.at(5100); select pg_temp.as_user(:'bp', format('public.vs_get(%L, %L, true)', :'bk', :'g4')) is not null;
select pg_temp.at(5200); select pg_temp.as_user(:'bp', format('public.vs_get(%L, %L, true)', :'bk', :'g4')) is not null;
select pg_temp.at(5300); select pg_temp.as_user(:'bp', format('public.vs_get(%L, %L, true)', :'bk', :'g4')) is not null;
select pg_temp.at(5309);
select pg_temp.eq('hitam masih ada masa pada saat 299', (pg_temp.as_user(:'bp', format('public.vs_get(%L, %L, true)', :'bk', :'g4')))->>'status', 'active');
select pg_temp.at(5311);
select pg_temp.eq('jam hitam habis: putih menang', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, true)', :'wk', :'g4')))->>'result', '1-0');
select pg_temp.eq('sebab masa, jam hitam 0', (select reason || '/' || b_ms from public.vs_games where id = :'g4'), 'masa/0');

-- Hitam tutup app sebelum jam habis: game jadi santai, jam berhenti, tak kalah.
select pg_temp.at(6000);
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g5 \gset
select pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, true)', :B::uuid, :'g5')) is not null;
select case when white = :A then :P1 else :P2 end as wp, white as wk, case when black = :A then :P1 else :P2 end as bp, black as bk
  from public.vs_games where id = :'g5' \gset
select pg_temp.as_user(:'wp', format('public.vs_move(%L, %L, %L, 0)', :'wk', :'g5', 'd2d4')) is not null;
select pg_temp.at(6100); select pg_temp.as_user(:'bp', format('public.vs_get(%L, %L, true)', :'bk', :'g5')) is not null;
select pg_temp.at(7000);
select pg_temp.eq('hitam hilang: santai, bukan kalah', (pg_temp.as_user(:'wp', format('public.vs_get(%L, %L, true)', :'wk', :'g5')))->>'mode', 'santai');
select pg_temp.eq('jam hitam dikira sampai ping terakhir (100 saat)', (select b_ms from public.vs_games where id = :'g5'), 200000);
-- Santai: hitam jalan sehari kemudian (putih takde). Jam tak berjalan.
select pg_temp.at(90000);
select pg_temp.eq('hitam jalan masa santai', (pg_temp.as_user(:'bp', format('public.vs_move(%L, %L, %L, 1)', :'bk', :'g5', 'd7d5')))->>'mode', 'santai');
select pg_temp.eq('jam hitam tak berubah masa santai', (select b_ms from public.vs_games where id = :'g5'), 200000);
-- Santai 7 hari tanpa move: putih (giliran) kalah.
select pg_temp.at(90000 + 7 * 86400 + 1);
select pg_temp.eq('7 hari tak jalan: kalah', (pg_temp.as_user(:'bp', format('public.vs_list(%L)', :'bk')))#>>'{games,0,reason}', 'lambat');
select pg_temp.eq('7 hari: hitam menang', (select result from public.vs_games where id = :'g5'), '0-1');

-- Menyerah walaupun bukan giliran.
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 15)', :A::uuid, :B::uuid)))->>'id' as g6 \gset
select pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, true)', :B::uuid, :'g6')) is not null;
select case when white = :A then :P1 else :P2 end as wp, white as wk, case when black = :A then :P1 else :P2 end as bp, black as bk
  from public.vs_games where id = :'g6' \gset
select pg_temp.eq('hitam menyerah masa giliran putih', (pg_temp.as_user(:'bp', format('public.vs_resign(%L, %L)', :'bk', :'g6')))->>'result', '1-0');

-- Masa habis tapi lawan tinggal king je: seri.
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g7 \gset
select pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, true)', :B::uuid, :'g7')) is not null;
update public.vs_games set fen = '4k3/4p3/8/8/8/8/8/4K3 b - - 0 40', ply = 10, b_ms = 1000, mode = 'live', turn_at = (select t from public.t_now) where id = :'g7';
select pg_temp.at(90000 + 7 * 86400 + 3);
select pg_temp.eq('masa hitam habis, putih tinggal king je: seri', (pg_temp.as_user(case when (select white from public.vs_games where id = :'g7') = :A then :P2 else :P1 end::uuid,
  format('public.vs_get(%L, %L, true)', (select black from public.vs_games where id = :'g7'), :'g7')))->>'reason', 'masa-seri');
select pg_temp.eq('seri masa: keputusan', (select result from public.vs_games where id = :'g7'), '1/2-1/2');

-- ── Ulang 3 kali ──
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 15)', :A::uuid, :D::uuid)))->>'id' as g8 \gset
select pg_temp.eq('adik-beradik (akaun sama) boleh main', (pg_temp.as_user(:P1, format('public.vs_respond(%L, %L, true)', :D::uuid, :'g8')))->>'status', 'active');
select white as wk, black as bk from public.vs_games where id = :'g8' \gset
select pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 0)', :'wk', :'g8', 'g1f3'))->>'ply';
select pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 1)', :'bk', :'g8', 'g8f6'))->>'ply';
select pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 2)', :'wk', :'g8', 'f3g1'))->>'ply';
select pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 3)', :'bk', :'g8', 'f6g8'))->>'ply';
select pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 4)', :'wk', :'g8', 'g1f3'))->>'ply';
select pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 5)', :'bk', :'g8', 'g8f6'))->>'ply';
select pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 6)', :'wk', :'g8', 'f3g1'))->>'ply';
select pg_temp.eq('belum habis sebelum ulang ketiga', (select status from public.vs_games where id = :'g8'), 'active');
select pg_temp.eq('ulang 3 kali: seri', (pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 7)', :'bk', :'g8', 'f6g8')))->>'reason', 'ulang');

-- ── Promote ──
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 15)', :A::uuid, :D::uuid)))->>'id' as g9 \gset
select pg_temp.as_user(:P1, format('public.vs_respond(%L, %L, true)', :D::uuid, :'g9')) is not null;
select white as wk, black as bk from public.vs_games where id = :'g9' \gset
update public.vs_games set fen = '8/P6k/8/8/8/8/8/K7 w - - 0 50', ply = 20, keys = array['8/P6k/8/8/8/8/8/K7 w - -'] where id = :'g9';
select pg_temp.eq('promote tanpa huruf ditolak', pg_temp.err_as(:P1, format('select public.vs_move(%L, %L, %L, 20)', :'wk', :'g9', 'a7a8')), '22023');
select pg_temp.eq('promote jadi knight', (pg_temp.as_user(:P1, format('public.vs_move(%L, %L, %L, 20)', :'wk', :'g9', 'a7a8n')))->>'fen', 'N7/7k/8/8/8/8/8/K7 b - - 0 50');
select pg_temp.eq('K+N lawan K: seri bahan', (select reason from public.vs_games where id = :'g9'), 'bahan');

-- ── Tolak, luput, had ──
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g10 \gset
select pg_temp.eq('B tolak', (pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, false)', :B::uuid, :'g10')))->>'reason', 'tolak');
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g11 \gset
select pg_temp.at(90000 + 10 * 86400 + 400 + 3);
select pg_temp.eq('3 hari tak dijawab: luput', (pg_temp.as_user(:P2, format('public.vs_get(%L, %L, false)', :B::uuid, :'g11')))->>'reason', 'luput');
select pg_temp.eq('terima cabaran luput ditolak', pg_temp.err_as(:P2, format('select public.vs_respond(%L, %L, true)', :B::uuid, :'g11')), 'P0002');
-- Had 10 game serentak: isi dengan game palsu.
insert into public.vs_games (white, black, challenger, mins, status, mode, w_ms, b_ms, created_at, started_at, turn_at)
  select :A, :D, :A, 5, 'active', 'santai', 300000, 300000, t, t, t from public.t_now, generate_series(1, 10);
select pg_temp.eq('had 10 game serentak', pg_temp.err_as(:P1, format('select public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)), 'P0001');
delete from public.vs_games where white = :A and black = :D and moves = '' and status = 'active';

-- ── Parent tutup VS ──
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g12 \gset
select pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, true)', :B::uuid, :'g12')) is not null;
select pg_temp.eq('parent B tutup VS', pg_temp.err_as(:P2, format('update public.kids set vs_on = false where id = %L', :B::uuid)), 'ok');
select pg_temp.eq('game aktif dibatalkan', (select reason || coalesce(result, '-') from public.vs_games where id = :'g12'), 'tutup-');
select pg_temp.eq('A tak boleh cabar B (VS ditutup)', pg_temp.err_as(:P1, format('select public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)), 'P0001');
select pg_temp.eq('B tak boleh cabar sesiapa', pg_temp.err_as(:P2, format('select public.vs_challenge(%L, %L, 5)', :B::uuid, :A::uuid)), 'P0001');
select pg_temp.eq('senarai B: on false', (pg_temp.as_user(:P2, format('public.vs_list(%L)', :B::uuid)))->>'on', 'false');
select pg_temp.eq('senarai A: B ditanda tak boleh', (pg_temp.as_user(:P1, format('public.vs_list(%L)', :A::uuid)))#>>'{friends,0,on}', 'false');
select pg_temp.eq('parent A tak boleh ubah vs_on anak B', pg_temp.err_as(:P1, format('update public.kids set vs_on = true where id = %L', :B::uuid)), 'ok');
select pg_temp.eq('...dan memang tak berubah (RLS)', (select vs_on from public.kids where id = :B), false);
update public.kids set vs_on = true where id = :B;

-- ── Buang kawan ──
select (pg_temp.as_user(:P1, format('public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)))->>'id' as g13 \gset
select pg_temp.as_user(:P2, format('public.vs_respond(%L, %L, true)', :B::uuid, :'g13')) is not null;
select pg_temp.eq('B buang A', pg_temp.err_as(:P2, format('select public.friend_remove(%L, %L)', :B::uuid, :A::uuid)), 'ok');
select pg_temp.eq('buang kawan: game dibatalkan', (select reason || coalesce(result, '-') from public.vs_games where id = :'g13'), 'bukan-kawan-');
select pg_temp.eq('bukan kawan: tak boleh cabar', pg_temp.err_as(:P1, format('select public.vs_challenge(%L, %L, 5)', :A::uuid, :B::uuid)), '42501');
select pg_temp.eq('bukan kawan: senarai kawan A tinggal D', (pg_temp.as_user(:P1, format('public.vs_list(%L)', :A::uuid)))#>>'{friends,0,user}', 'danish');

-- Padam pemain: game dia hilang (cascade).
delete from public.kids where id = :D;
select pg_temp.eq('padam pemain: game dia hilang', (select count(*) from public.vs_games where white = :D or black = :D)::int, 0);
rollback;
