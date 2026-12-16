-- Masta Chess: VS, game live dengan kawan. Run dalam Supabase SQL Editor lepas streak.sql dan chess-engine.sql.
-- Selamat untuk run semula.
--
-- Keselamatan (ramai pemain budak-budak):
-- - Cabar kawan je: kedua-dua pemain mesti kawan (status accepted dalam friendships, dua-dua setuju guna kod).
-- - Tiada chat. Cuma emoji siap ada: 👍 (up), 😮 (wow), GG (gg).
-- - Parent boleh tutup VS untuk anak (kids.vs_on, butang dalam Akaun). Tutup: cabaran dan game yang belum habis dibatalkan.
-- - Buang kawan: cabaran dan game dengan dia dibatalkan serta-merta.
--
-- Server yang kawal semua: giliran, move sah (chess-engine.sql), jam, menang kalah. App cuma hantar move.
-- Jam (5, 10 atau 15 minit seorang, tanpa tambahan masa):
-- - Live: jam pihak yang giliran berjalan. Habis = kalah (seri kalau lawan tinggal king je).
-- - App yang tengah buka game hantar ping setiap 10 saat. Kalau pihak yang giliran takde ping lebih 30 saat (tutup app),
--   game jadi santai: jam berhenti (masa dia dikira sampai ping terakhir), dan dia boleh sambung bila buka app.
-- - Santai jadi live semula bila dua-dua buka game. Santai tanpa move 7 hari: pihak yang giliran kalah.
-- - Cabaran yang tak dijawab 3 hari luput.
-- Masa dikira dengan jam server (public._vs_now), bukan jam phone.

alter table public.kids add column if not exists vs_on boolean not null default true;

create table if not exists public.vs_games (
  id uuid primary key default gen_random_uuid(),
  white uuid not null references public.kids (id) on delete cascade,
  black uuid not null references public.kids (id) on delete cascade,
  challenger uuid not null,
  mins int not null check (mins in (5, 10, 15)),
  status text not null default 'pending' check (status in ('pending', 'active', 'over')),
  mode text not null default 'live' check (mode in ('live', 'santai')),
  fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  moves text not null default '',              -- move UCI dipisah dengan ruang
  keys text[] not null default array['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -'],
  ply int not null default 0,
  w_ms int not null default 0,                 -- baki masa (ms) pada turn_at
  b_ms int not null default 0,
  turn_at timestamptz,                         -- bila jam pihak yang giliran mula berjalan (live)
  offer text check (offer in ('w', 'b')),      -- tawaran seri yang belum dijawab
  offer_w int not null default -10,            -- ply tawaran seri terakhir setiap pihak (tawar semula lepas 2 ply)
  offer_b int not null default -10,
  emo jsonb not null default '{}'::jsonb,      -- emoji terakhir setiap pihak: {"w": {"e": "gg", "n": 3}}
  result text check (result in ('1-0', '0-1', '1/2-1/2')),
  reason text,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  last_move_at timestamptz,
  ended_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint vs_games_players check (white <> black),
  constraint vs_games_challenger check (challenger = white or challenger = black)
);
create index if not exists vs_games_white_idx on public.vs_games (white, status);
create index if not exists vs_games_black_idx on public.vs_games (black, status);

-- Bila setiap pemain terakhir buka game (ping). Jadual berasingan supaya ping tak hantar update Realtime.
create table if not exists public.vs_seen (
  game uuid not null references public.vs_games (id) on delete cascade,
  kid uuid not null,
  at timestamptz not null,
  primary key (game, kid)
);

-- vs_games: parent boleh baca game anak sendiri (untuk Realtime). Ubah cuma melalui fungsi di bawah.
alter table public.vs_games enable row level security;
alter table public.vs_seen enable row level security;
revoke all on public.vs_games from anon, authenticated;
revoke all on public.vs_seen from anon, authenticated;
grant select on public.vs_games to authenticated;
drop policy if exists "parent baca game anak" on public.vs_games;
create policy "parent baca game anak" on public.vs_games for select to authenticated
  using (exists (select 1 from public.kids k where k.id in (white, black) and k.parent_id = (select auth.uid())));

-- Realtime: app dengar perubahan vs_games (game sendiri je, ikut policy di atas).
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'vs_games') then
    alter publication supabase_realtime add table public.vs_games;
  end if;
end $$;

-- Masa sekarang (server). Fungsi sendiri supaya ujian boleh tukar masa.
create or replace function public._vs_now() returns timestamptz language sql stable set search_path = '' as $$ select now() $$;
revoke all on function public._vs_now() from public, anon, authenticated;

create or replace function public._vs_ms(i interval) returns bigint language sql immutable set search_path = '' as $$
  select floor(extract(epoch from i) * 1000)::bigint;
$$;
revoke all on function public._vs_ms(interval) from public, anon, authenticated;

-- Tamatkan game. res null = batal (tiada menang kalah).
create or replace function public._vs_end(gid uuid, res text, why text) returns void language sql set search_path = '' as $$
  update public.vs_games set status = 'over', result = res, reason = why, offer = null, ended_at = public._vs_now(), updated_at = public._vs_now()
  where id = gid and status <> 'over';
$$;
revoke all on function public._vs_end(uuid, text, text) from public, anon, authenticated;

-- Pihak `side` tinggal king je? (Masa lawan habis tapi pihak ni tak boleh checkmate: seri.)
create or replace function public._vs_lone(fen text, side text) returns boolean language sql immutable set search_path = '' as $$
  select regexp_replace(split_part(fen, ' ', 1), case when side = 'w' then '[^PNBRQ]' else '[^pnbrq]' end, '', 'g') = '';
$$;
revoke all on function public._vs_lone(text, text) from public, anon, authenticated;

-- Kemas kini keadaan game ikut masa: cabaran luput, jam habis, live jadi santai, santai jadi live, santai terlalu lama.
-- Dipanggil di awal setiap fungsi VS (dengan baris game dikunci). Pulang baris terkini.
create or replace function public._vs_tick(gid uuid) returns public.vs_games language plpgsql set search_path = '' as $$
declare
  g public.vs_games; now_ timestamptz := public._vs_now(); side text; mover uuid; other uuid;
  seen_m timestamptz; seen_o timestamptz; here_m boolean; here_o boolean; left_ms bigint; until_ timestamptz;
begin
  select * into g from public.vs_games where id = gid for update;
  if not found then raise exception 'Game ni dah tak ada.' using errcode = 'P0002'; end if;
  if g.status = 'pending' then
    if g.created_at < now_ - interval '3 days' then perform public._vs_end(gid, null, 'luput'); end if;
  elsif g.status = 'active' then
    side := split_part(g.fen, ' ', 2);
    mover := case when side = 'w' then g.white else g.black end;
    other := case when side = 'w' then g.black else g.white end;
    select at into seen_m from public.vs_seen where game = gid and kid = mover;
    select at into seen_o from public.vs_seen where game = gid and kid = other;
    here_m := seen_m is not null and seen_m >= now_ - interval '30 seconds';
    here_o := seen_o is not null and seen_o >= now_ - interval '30 seconds';
    if g.mode = 'live' then
      -- Masa dikira sampai sekarang kalau dia ada, atau sampai ping terakhir dia kalau dia dah tutup app.
      until_ := case when here_m then now_ else greatest(coalesce(seen_m, g.turn_at), g.turn_at) end;
      left_ms := (case when side = 'w' then g.w_ms else g.b_ms end) - public._vs_ms(until_ - g.turn_at);
      if left_ms <= 0 then
        update public.vs_games set w_ms = case when side = 'w' then 0 else w_ms end, b_ms = case when side = 'b' then 0 else b_ms end where id = gid;
        if public._vs_lone(g.fen, case when side = 'w' then 'b' else 'w' end) then perform public._vs_end(gid, '1/2-1/2', 'masa-seri');
        else perform public._vs_end(gid, case when side = 'w' then '0-1' else '1-0' end, 'masa'); end if;
      elsif not here_m then
        update public.vs_games set mode = 'santai', turn_at = now_, updated_at = now_,
          w_ms = case when side = 'w' then left_ms else w_ms end, b_ms = case when side = 'b' then left_ms else b_ms end
        where id = gid;
      end if;
    else
      if here_m and here_o then
        update public.vs_games set mode = 'live', turn_at = now_, updated_at = now_ where id = gid;
      elsif coalesce(g.last_move_at, g.started_at) < now_ - interval '7 days' then
        perform public._vs_end(gid, case when side = 'w' then '0-1' else '1-0' end, 'lambat');
      end if;
    end if;
  end if;
  select * into g from public.vs_games where id = gid;
  return g;
end; $$;
revoke all on function public._vs_tick(uuid) from public, anon, authenticated;

-- Keadaan game untuk app, dari sudut pemain who.
drop function if exists public._vs_view(public.vs_games, uuid);
create function public._vs_view(g public.vs_games, who uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', g.id, 'me', case when g.white = who then 'w' else 'b' end,
    'white', (select username from public.kids where id = g.white),
    'black', (select username from public.kids where id = g.black),
    'opp', case when g.white = who then g.black else g.white end,
    'mine', g.challenger = who,
    'status', g.status, 'mode', g.mode, 'mins', g.mins, 'fen', g.fen, 'moves', g.moves, 'ply', g.ply,
    'w_ms', g.w_ms, 'b_ms', g.b_ms, 'turn_at', g.turn_at, 'now', public._vs_now(),
    'offer', g.offer,
    'can_offer', g.status = 'active' and g.offer is null and g.ply >= 2
      and g.ply - (case when g.white = who then g.offer_w else g.offer_b end) >= 2,
    'emo', g.emo, 'result', g.result, 'reason', g.reason,
    'opp_here', coalesce((select s.at >= public._vs_now() - interval '30 seconds' from public.vs_seen s
      where s.game = g.id and s.kid = case when g.white = who then g.black else g.white end), false),
    'created_at', g.created_at, 'started_at', g.started_at, 'last_move_at', g.last_move_at, 'ended_at', g.ended_at);
$$;
revoke all on function public._vs_view(public.vs_games, uuid) from public, anon, authenticated;

-- Game ni milik pemain kid (pemain kid dalam akaun yang log masuk)? Pulang baris terkini (lepas _vs_tick).
create or replace function public._vs_mine(kid uuid, gid uuid) returns public.vs_games language plpgsql set search_path = '' as $$
declare g public.vs_games;
begin
  perform public._my_kid(kid);
  if not exists (select 1 from public.vs_games where id = gid and (white = kid or black = kid)) then
    raise exception 'Game ni dah tak ada.' using errcode = 'P0002';
  end if;
  g := public._vs_tick(gid);
  return g;
end; $$;
revoke all on function public._vs_mine(uuid, uuid) from public, anon, authenticated;

create or replace function public._vs_need_on(kid uuid) returns void language plpgsql stable set search_path = '' as $$
begin
  if not (select vs_on from public.kids where id = kid) then
    raise exception 'VS ditutup untuk pemain ni. Parent boleh buka dalam page Akaun.' using errcode = 'P0001';
  end if;
end; $$;
revoke all on function public._vs_need_on(uuid) from public, anon, authenticated;

-- Cabar kawan. mins: 5, 10 atau 15. Warna dipilih rawak. Pulang keadaan game (status pending).
create or replace function public.vs_challenge(kid uuid, other uuid, mins int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.vs_games; pw uuid; pb uuid; x record;
begin
  perform public._my_kid(kid);
  perform public._vs_need_on(kid);
  if mins is null or mins not in (5, 10, 15) then raise exception 'Pilih jam 5, 10 atau 15 minit.' using errcode = '22023'; end if;
  if other is null or other = kid or not exists (select 1 from public.friendships
      where a = least(kid, other) and b = greatest(kid, other) and status = 'accepted') then
    raise exception 'Kau cuma boleh cabar kawan.' using errcode = '42501';
  end if;
  if not (select vs_on from public.kids where id = other) then
    raise exception 'Kawan ni tak boleh dicabar sekarang.' using errcode = 'P0001';
  end if;
  -- Kunci dua pemain (ikut susunan id) supaya dua cabaran serentak tak lepas had.
  perform 1 from public.kids where id in (kid, other) order by id for update;
  -- Kemas kini game lama dulu (luput, jam habis) supaya had dikira betul.
  for x in select id from public.vs_games where status <> 'over' and (white in (kid, other) or black in (kid, other)) loop
    perform public._vs_tick(x.id);
  end loop;
  if exists (select 1 from public.vs_games where status <> 'over'
      and ((white = kid and black = other) or (white = other and black = kid))) then
    raise exception 'Dah ada cabaran atau game dengan kawan ni.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.vs_games where status <> 'over' and (white = kid or black = kid)) >= 10 then
    raise exception 'Had 10 game dan cabaran serentak. Habiskan yang ada dulu.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.vs_games where status <> 'over' and (white = other or black = other)) >= 10 then
    raise exception 'Kawan ni dah ada banyak game. Cuba lagi nanti.' using errcode = 'P0001';
  end if;
  if random() < 0.5 then pw := kid; pb := other; else pw := other; pb := kid; end if;
  insert into public.vs_games (white, black, challenger, mins, w_ms, b_ms, created_at, updated_at)
  values (pw, pb, kid, mins, mins * 60000, mins * 60000, public._vs_now(), public._vs_now()) returning * into g;
  insert into public.vs_seen (game, kid, at) values (g.id, kid, public._vs_now());
  return public._vs_view(g, kid);
end; $$;
revoke all on function public.vs_challenge(uuid, uuid, int) from public, anon;
grant execute on function public.vs_challenge(uuid, uuid, int) to authenticated;

-- Jawab cabaran: terima (game mula, jam putih berjalan) atau tolak.
create or replace function public.vs_respond(kid uuid, game uuid, ok boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.vs_games;
begin
  g := public._vs_mine(kid, game);
  if g.status <> 'pending' or g.challenger = kid then
    raise exception 'Cabaran ni dah tak ada.' using errcode = 'P0002';
  end if;
  if not ok then
    perform public._vs_end(game, null, 'tolak');
  else
    perform public._vs_need_on(kid);
    insert into public.vs_seen (game, kid, at) values (game, kid, public._vs_now())
      on conflict on constraint vs_seen_pkey do update set at = excluded.at;
    update public.vs_games set status = 'active', mode = 'live', started_at = public._vs_now(), turn_at = public._vs_now(),
      updated_at = public._vs_now() where id = game;
    g := public._vs_tick(game); -- putih takde: terus santai
  end if;
  select * into g from public.vs_games where id = game;
  return public._vs_view(g, kid);
end; $$;
revoke all on function public.vs_respond(uuid, uuid, boolean) from public, anon;
grant execute on function public.vs_respond(uuid, uuid, boolean) to authenticated;

-- Batal: cabaran sendiri yang belum dijawab, atau game yang belum ada move dari dua-dua pihak (tiada menang kalah).
create or replace function public.vs_cancel(kid uuid, game uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.vs_games;
begin
  g := public._vs_mine(kid, game);
  if g.status = 'pending' and g.challenger = kid then
    perform public._vs_end(game, null, 'batal');
  elsif g.status = 'active' and g.ply < 2 then
    perform public._vs_end(game, null, 'batal');
  elsif g.status <> 'over' then
    raise exception 'Game dah bermula. Nak berhenti, tekan Menyerah.' using errcode = 'P0001';
  end if;
  select * into g from public.vs_games where id = game;
  return public._vs_view(g, kid);
end; $$;
revoke all on function public.vs_cancel(uuid, uuid) from public, anon;
grant execute on function public.vs_cancel(uuid, uuid) to authenticated;

-- Keadaan game. here = app tengah tunjuk game ni (ping: kira pemain ni ada).
create or replace function public.vs_get(kid uuid, game uuid, here boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.vs_games;
begin
  perform public._my_kid(kid);
  if here and exists (select 1 from public.vs_games where id = game and (white = kid or black = kid) and status <> 'over') then
    -- Baru kembali (tiada ping 30 saat): sentuh game supaya Realtime bagi tahu lawan yang dia dah ada.
    if not exists (select 1 from public.vs_seen s where s.game = vs_get.game and s.kid = vs_get.kid and s.at >= public._vs_now() - interval '30 seconds') then
      update public.vs_games set updated_at = public._vs_now() where id = game;
    end if;
    insert into public.vs_seen (game, kid, at) values (game, kid, public._vs_now())
      on conflict on constraint vs_seen_pkey do update set at = excluded.at;
  end if;
  g := public._vs_mine(kid, game);
  return public._vs_view(g, kid);
end; $$;
revoke all on function public.vs_get(uuid, uuid, boolean) from public, anon;
grant execute on function public.vs_get(uuid, uuid, boolean) to authenticated;

-- Main satu move (UCI, contoh e2e4 atau e7e8q). ply = bilangan move yang app nampak (elak move dihantar dua kali).
create or replace function public.vs_move(kid uuid, game uuid, uci text, ply int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.vs_games; side text; now_ timestamptz := public._vs_now(); used bigint; nfen text; why text; k text[]; here_o boolean; other uuid;
begin
  perform public._my_kid(kid);
  perform public._vs_need_on(kid);
  insert into public.vs_seen (game, kid, at)
    select game, kid, now_ where exists (select 1 from public.vs_games where id = game and (white = kid or black = kid) and status = 'active')
    on conflict on constraint vs_seen_pkey do update set at = excluded.at;
  g := public._vs_mine(kid, game);
  if g.status <> 'active' then raise exception 'Game ni dah habis.' using errcode = 'P0001'; end if;
  side := split_part(g.fen, ' ', 2);
  if (side = 'w' and g.white <> kid) or (side = 'b' and g.black <> kid) then
    raise exception 'Bukan giliran kau.' using errcode = 'P0001';
  end if;
  if ply is distinct from g.ply then raise exception 'Papan tak terkini. Cuba lagi.' using errcode = 'P0001'; end if;
  uci := lower(btrim(coalesce(uci, '')));
  if uci !~ '^[a-h][1-8][a-h][1-8][qrbn]?$' or not (uci = any (public._cx_moves(g.fen))) then
    raise exception 'Move tak sah.' using errcode = '22023';
  end if;
  nfen := public._cx_play(g.fen, uci);
  k := g.keys || public._cx_key(nfen);
  other := case when side = 'w' then g.black else g.white end;
  here_o := coalesce((select s.at >= now_ - interval '30 seconds' from public.vs_seen s where s.game = g.id and s.kid = other), false);
  used := case when g.mode = 'live' then public._vs_ms(now_ - g.turn_at) else 0 end;
  update public.vs_games set
    fen = nfen, keys = k, ply = g.ply + 1,
    moves = case when g.moves = '' then uci else g.moves || ' ' || uci end,
    w_ms = case when side = 'w' then greatest(1, w_ms - used) else w_ms end,
    b_ms = case when side = 'b' then greatest(1, b_ms - used) else b_ms end,
    turn_at = now_, last_move_at = now_, updated_at = now_,
    mode = case when here_o then 'live' else 'santai' end,
    offer = case when offer is not null and offer <> side then null else offer end
  where id = g.id;
  why := public._cx_end(nfen, k);
  if why = 'mat' then perform public._vs_end(g.id, case when side = 'w' then '1-0' else '0-1' end, 'mat');
  elsif why is not null then perform public._vs_end(g.id, '1/2-1/2', why); end if;
  select * into g from public.vs_games where id = game;
  return public._vs_view(g, kid);
end; $$;
revoke all on function public.vs_move(uuid, uuid, text, int) from public, anon;
grant execute on function public.vs_move(uuid, uuid, text, int) to authenticated;

-- Menyerah (bila-bila masa, walaupun bukan giliran sendiri).
create or replace function public.vs_resign(kid uuid, game uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.vs_games;
begin
  g := public._vs_mine(kid, game);
  if g.status <> 'active' then raise exception 'Game ni dah habis.' using errcode = 'P0001'; end if;
  perform public._vs_end(game, case when g.white = kid then '0-1' else '1-0' end, 'serah');
  select * into g from public.vs_games where id = game;
  return public._vs_view(g, kid);
end; $$;
revoke all on function public.vs_resign(uuid, uuid) from public, anon;
grant execute on function public.vs_resign(uuid, uuid) to authenticated;

-- Seri: what = 'offer' (tawar), 'accept' (terima tawaran lawan), 'decline' (tolak tawaran lawan).
-- Tawaran kekal sampai lawan jawab atau lawan jalan. Boleh tawar semula lepas 2 ply.
create or replace function public.vs_draw(kid uuid, game uuid, what text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.vs_games; me text;
begin
  g := public._vs_mine(kid, game);
  if g.status <> 'active' then raise exception 'Game ni dah habis.' using errcode = 'P0001'; end if;
  me := case when g.white = kid then 'w' else 'b' end;
  if what = 'offer' then
    if g.offer is not null or g.ply < 2 or g.ply - (case when me = 'w' then g.offer_w else g.offer_b end) < 2 then
      raise exception 'Tak boleh tawar seri sekarang.' using errcode = 'P0001';
    end if;
    update public.vs_games set offer = me, updated_at = public._vs_now(),
      offer_w = case when me = 'w' then g.ply else offer_w end, offer_b = case when me = 'b' then g.ply else offer_b end
    where id = game;
  elsif what in ('accept', 'decline') then
    if g.offer is null or g.offer = me then raise exception 'Tawaran seri dah tak ada.' using errcode = 'P0002'; end if;
    if what = 'accept' then perform public._vs_end(game, '1/2-1/2', 'setuju');
    else update public.vs_games set offer = null, updated_at = public._vs_now() where id = game; end if;
  else
    raise exception 'Pilihan tak sah.' using errcode = '22023';
  end if;
  select * into g from public.vs_games where id = game;
  return public._vs_view(g, kid);
end; $$;
revoke all on function public.vs_draw(uuid, uuid, text) from public, anon;
grant execute on function public.vs_draw(uuid, uuid, text) to authenticated;

-- Emoji siap ada sahaja (tiada teks bebas): up 👍, wow 😮, gg GG. Paling kerap sekali setiap 2 saat, 40 setiap game.
create or replace function public.vs_emoji(kid uuid, game uuid, e text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.vs_games; me text; cur jsonb; n int;
begin
  g := public._vs_mine(kid, game);
  if e is null or e not in ('up', 'wow', 'gg') then raise exception 'Emoji tak sah.' using errcode = '22023'; end if;
  if g.status = 'pending' then raise exception 'Game belum mula.' using errcode = 'P0001'; end if;
  if g.status = 'over' and g.ended_at < public._vs_now() - interval '10 minutes' then
    raise exception 'Game ni dah lama habis.' using errcode = 'P0001';
  end if;
  me := case when g.white = kid then 'w' else 'b' end;
  cur := g.emo -> me;
  n := coalesce((cur ->> 'n')::int, 0);
  if n >= 40 then raise exception 'Cukup emoji untuk game ni.' using errcode = 'P0001'; end if;
  if cur is not null and (cur ->> 'at')::timestamptz > public._vs_now() - interval '2 seconds' then
    raise exception 'Tunggu sekejap.' using errcode = 'P0001';
  end if;
  update public.vs_games set emo = emo || jsonb_build_object(me, jsonb_build_object('e', e, 'n', n + 1, 'at', public._vs_now())),
    updated_at = public._vs_now() where id = game;
  select * into g from public.vs_games where id = game;
  return public._vs_view(g, kid);
end; $$;
revoke all on function public.vs_emoji(uuid, uuid, text) from public, anon;
grant execute on function public.vs_emoji(uuid, uuid, text) to authenticated;

-- Page VS: VS dibuka atau tak, kawan yang boleh dicabar, cabaran dan game yang belum habis, dan 15 game terakhir (30 hari).
create or replace function public.vs_list(kid uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare x record;
begin
  perform public._my_kid(kid);
  for x in select id from public.vs_games where status <> 'over' and (white = kid or black = kid) loop
    perform public._vs_tick(x.id);
  end loop;
  return jsonb_build_object(
    'on', (select vs_on from public.kids where id = kid),
    'friends', coalesce((
      select jsonb_agg(jsonb_build_object('id', k.id, 'user', k.username, 'on', k.vs_on) order by k.username)
      from public.friendships f join public.kids k on k.id = case when f.a = kid then f.b else f.a end
      where (f.a = kid or f.b = kid) and f.status = 'accepted'), '[]'::jsonb),
    'games', coalesce((
      select jsonb_agg(public._vs_view(g, kid) order by (g.status = 'over'), coalesce(g.ended_at, g.last_move_at, g.created_at) desc)
      from public.vs_games g
      where g.id in (
        select id from public.vs_games where (white = kid or black = kid) and status <> 'over'
        union all
        (select id from public.vs_games where (white = kid or black = kid) and status = 'over' and reason not in ('batal', 'tolak', 'luput', 'tutup', 'bukan-kawan')
          and ended_at > public._vs_now() - interval '30 days' order by ended_at desc limit 15))), '[]'::jsonb),
    'now', public._vs_now());
end; $$;
revoke all on function public.vs_list(uuid) from public, anon;
grant execute on function public.vs_list(uuid) to authenticated;

-- Parent tutup VS (kids.vs_on = false): batalkan cabaran dan game yang belum habis.
create or replace function public._vs_kid_off() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.vs_on and not new.vs_on then
    update public.vs_games set status = 'over', result = null, reason = 'tutup', offer = null, ended_at = public._vs_now(), updated_at = public._vs_now()
    where status <> 'over' and (white = new.id or black = new.id);
  end if;
  return new;
end; $$;
revoke all on function public._vs_kid_off() from public, anon, authenticated;
drop trigger if exists vs_kid_off on public.kids;
create trigger vs_kid_off after update of vs_on on public.kids for each row execute function public._vs_kid_off();

-- Bukan kawan lagi (buang kawan): batalkan cabaran dan game antara dua pemain tu.
create or replace function public._vs_unfriend() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.status = 'accepted' then
    update public.vs_games set status = 'over', result = null, reason = 'bukan-kawan', offer = null, ended_at = public._vs_now(), updated_at = public._vs_now()
    where status <> 'over' and ((white = old.a and black = old.b) or (white = old.b and black = old.a));
  end if;
  return old;
end; $$;
revoke all on function public._vs_unfriend() from public, anon, authenticated;
drop trigger if exists vs_unfriend on public.friendships;
create trigger vs_unfriend after delete on public.friendships for each row execute function public._vs_unfriend();
