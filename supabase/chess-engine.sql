-- Masta Chess: peraturan chess dalam database, untuk game VS (supabase/vs.sql).
-- Server sendiri yang semak setiap move sah atau tak, jadi app yang diubah tak boleh main move haram.
-- Peraturan sama macam chess.js (yang app guna): castling, en passant, promote, check, checkmate, stalemate,
-- piece tak cukup, 50 move dan ulang 3 kali. Diuji dengan beribu game rawak berbanding chess.js (supabase/test/engine-test.mjs).
-- Run dalam Supabase SQL Editor sebelum vs.sql. Selamat untuk run semula. Fungsi dalaman sahaja (tiada akses dari app).
--
-- Papan: teks 64 aksara, petak i = rank * 8 + file (0 = a1, 7 = h1, 63 = h8). '.' kosong, PNBRQK putih, pnbrqk hitam.

-- FEN (bahagian papan) ke teks 64 aksara. FEN rosak: ralat.
create or replace function public._cx_board(fen text) returns text language plpgsql immutable set search_path = '' as $$
declare rows text[] := string_to_array(split_part(fen, ' ', 1), '/'); out text := ''; r int; c text; line text; i int;
begin
  if array_length(rows, 1) <> 8 then raise exception 'FEN rosak' using errcode = '22023'; end if;
  for r in 0..7 loop
    line := '';
    foreach c in array regexp_split_to_array(rows[8 - r], '') loop
      if c ~ '^[1-8]$' then line := line || repeat('.', c::int);
      elsif c ~ '^[pnbrqkPNBRQK]$' then line := line || c;
      else raise exception 'FEN rosak' using errcode = '22023'; end if;
    end loop;
    if length(line) <> 8 then raise exception 'FEN rosak' using errcode = '22023'; end if;
    out := out || line;
  end loop;
  return out;
end; $$;

-- Teks 64 aksara ke bahagian papan FEN.
create or replace function public._cx_place(b text) returns text language plpgsql immutable set search_path = '' as $$
declare out text := ''; r int; f int; n int; c text;
begin
  for r in reverse 7..0 loop
    n := 0;
    for f in 0..7 loop
      c := substr(b, r * 8 + f + 1, 1);
      if c = '.' then n := n + 1;
      else
        if n > 0 then out := out || n::text; n := 0; end if;
        out := out || c;
      end if;
    end loop;
    if n > 0 then out := out || n::text; end if;
    if r > 0 then out := out || '/'; end if;
  end loop;
  return out;
end; $$;

create or replace function public._cx_sq(s text) returns int language sql immutable set search_path = '' as $$
  select (ascii(substr(s, 2, 1)) - 49) * 8 + (ascii(substr(s, 1, 1)) - 97);
$$;
create or replace function public._cx_name(i int) returns text language sql immutable set search_path = '' as $$
  select chr(97 + i % 8) || chr(49 + i / 8);
$$;

-- Petak sq diserang oleh pihak `by` ('w' atau 'b')?
create or replace function public._cx_att(b text, sq int, by text) returns boolean language plpgsql immutable set search_path = '' as $$
declare
  f int := sq % 8; r int := sq / 8; nf int; nr int; d int; c text; k int;
  kn int[] := array[1,2, 2,1, 2,-1, 1,-2, -1,-2, -2,-1, -2,1, -1,2];
  kg int[] := array[1,0, 1,1, 0,1, -1,1, -1,0, -1,-1, 0,-1, 1,-1];
  cP text := case when by = 'w' then 'P' else 'p' end;
  cN text := case when by = 'w' then 'N' else 'n' end;
  cB text := case when by = 'w' then 'B' else 'b' end;
  cR text := case when by = 'w' then 'R' else 'r' end;
  cQ text := case when by = 'w' then 'Q' else 'q' end;
  cK text := case when by = 'w' then 'K' else 'k' end;
  pr int := case when by = 'w' then r - 1 else r + 1 end;
begin
  -- pawn: putih serang ke atas, jadi pawn putih yang serang sq berada satu rank di bawah
  if pr between 0 and 7 then
    if f > 0 and substr(b, pr * 8 + f, 1) = cP then return true; end if;
    if f < 7 and substr(b, pr * 8 + f + 2, 1) = cP then return true; end if;
  end if;
  for k in 0..7 loop
    nf := f + kn[k * 2 + 1]; nr := r + kn[k * 2 + 2];
    if nf between 0 and 7 and nr between 0 and 7 and substr(b, nr * 8 + nf + 1, 1) = cN then return true; end if;
    nf := f + kg[k * 2 + 1]; nr := r + kg[k * 2 + 2];
    if nf between 0 and 7 and nr between 0 and 7 and substr(b, nr * 8 + nf + 1, 1) = cK then return true; end if;
  end loop;
  -- garis lurus dan serong (kg: genap = lurus, ganjil = serong)
  for k in 0..7 loop
    nf := f; nr := r;
    loop
      nf := nf + kg[k * 2 + 1]; nr := nr + kg[k * 2 + 2];
      exit when nf < 0 or nf > 7 or nr < 0 or nr > 7;
      c := substr(b, nr * 8 + nf + 1, 1);
      if c <> '.' then
        if c = cQ or (k % 2 = 0 and c = cR) or (k % 2 = 1 and c = cB) then return true; end if;
        exit;
      end if;
    end loop;
  end loop;
  return false;
end; $$;

create or replace function public._cx_set(b text, i int, c text) returns text language sql immutable set search_path = '' as $$
  select overlay(b placing c from i + 1 for 1);
$$;

-- King pihak `side` kena check?
create or replace function public._cx_check(b text, side text) returns boolean language sql immutable set search_path = '' as $$
  select public._cx_att(b, strpos(b, case when side = 'w' then 'K' else 'k' end) - 1, case when side = 'w' then 'b' else 'w' end);
$$;

-- Semua move sah dalam posisi FEN, dalam bentuk UCI (contoh e2e4, e7e8q, e1g1 untuk castling).
create or replace function public._cx_moves(fen text) returns text[] language plpgsql immutable set search_path = '' as $$
declare
  b text := public._cx_board(fen);
  side text := split_part(fen, ' ', 2);
  cas text := split_part(fen, ' ', 3);
  ep text := split_part(fen, ' ', 4);
  epi int := case when ep ~ '^[a-h][36]$' then public._cx_sq(ep) else -1 end;
  them text := case when side = 'w' then 'b' else 'w' end;
  pseudo int[] := '{}'; -- pasangan from, to, promo(0 = tiada, 1..4 = q r b n)
  out text[] := '{}';
  i int; j int; f int; r int; nf int; nr int; k int; c text; t text; d int; up int; start int; last int; nb text; promo text;
  kn int[] := array[1,2, 2,1, 2,-1, 1,-2, -1,-2, -2,-1, -2,1, -1,2];
  kg int[] := array[1,0, 1,1, 0,1, -1,1, -1,0, -1,-1, 0,-1, 1,-1];
  own text := case when side = 'w' then '[PNBRQK]' else '[pnbrqk]' end;
  opp text := case when side = 'w' then '[pnbrqk]' else '[PNBRQK]' end;
  pc text; lo text;
begin
  if side not in ('w', 'b') then raise exception 'FEN rosak' using errcode = '22023'; end if;
  up := case when side = 'w' then 1 else -1 end;
  start := case when side = 'w' then 1 else 6 end;
  last := case when side = 'w' then 7 else 0 end;
  for i in 0..63 loop
    pc := substr(b, i + 1, 1);
    continue when pc !~ own;
    lo := lower(pc); f := i % 8; r := i / 8;
    if lo = 'p' then
      nr := r + up;
      if nr between 0 and 7 then
        j := nr * 8 + f;
        if substr(b, j + 1, 1) = '.' then
          pseudo := pseudo || array[i, j];
          if r = start and substr(b, (nr + up) * 8 + f + 1, 1) = '.' then pseudo := pseudo || array[i, (nr + up) * 8 + f]; end if;
        end if;
        for d in -1..1 by 2 loop
          nf := f + d;
          continue when nf < 0 or nf > 7;
          j := nr * 8 + nf;
          if substr(b, j + 1, 1) ~ opp or j = epi then pseudo := pseudo || array[i, j]; end if;
        end loop;
      end if;
    elsif lo = 'n' or lo = 'k' then
      for k in 0..7 loop
        if lo = 'n' then nf := f + kn[k * 2 + 1]; nr := r + kn[k * 2 + 2];
        else nf := f + kg[k * 2 + 1]; nr := r + kg[k * 2 + 2]; end if;
        continue when nf < 0 or nf > 7 or nr < 0 or nr > 7;
        t := substr(b, nr * 8 + nf + 1, 1);
        if t = '.' or t ~ opp then pseudo := pseudo || array[i, nr * 8 + nf]; end if;
      end loop;
    else
      for k in 0..7 loop
        continue when (lo = 'r' and k % 2 = 1) or (lo = 'b' and k % 2 = 0);
        nf := f; nr := r;
        loop
          nf := nf + kg[k * 2 + 1]; nr := nr + kg[k * 2 + 2];
          exit when nf < 0 or nf > 7 or nr < 0 or nr > 7;
          t := substr(b, nr * 8 + nf + 1, 1);
          if t = '.' then pseudo := pseudo || array[i, nr * 8 + nf];
          else
            if t ~ opp then pseudo := pseudo || array[i, nr * 8 + nf]; end if;
            exit;
          end if;
        end loop;
      end loop;
    end if;
  end loop;

  -- Buang move yang biar king sendiri kena check.
  for k in 0..coalesce(array_length(pseudo, 1), 0) / 2 - 1 loop
    i := pseudo[k * 2 + 1]; j := pseudo[k * 2 + 2];
    pc := substr(b, i + 1, 1);
    nb := public._cx_set(public._cx_set(b, j, pc), i, '.');
    if lower(pc) = 'p' and j = epi then
      nb := public._cx_set(nb, j - 8 * up, '.'); -- en passant: buang pawn yang dimakan
    end if;
    continue when public._cx_check(nb, side);
    if lower(pc) = 'p' and j / 8 = last then
      foreach promo in array array['q', 'r', 'b', 'n'] loop out := out || (public._cx_name(i) || public._cx_name(j) || promo); end loop;
    else
      out := out || (public._cx_name(i) || public._cx_name(j));
    end if;
  end loop;

  -- Castling: hak masih ada, king dan rook di petak asal, petak antara kosong, king tak kena check dan tak lalu petak diserang.
  if side = 'w' and substr(b, 5, 1) = 'K' and not public._cx_att(b, 4, them) then
    if strpos(cas, 'K') > 0 and substr(b, 8, 1) = 'R' and substr(b, 6, 2) = '..' and not public._cx_att(b, 5, them) and not public._cx_att(b, 6, them) then out := out || 'e1g1'::text; end if;
    if strpos(cas, 'Q') > 0 and substr(b, 1, 1) = 'R' and substr(b, 2, 3) = '...' and not public._cx_att(b, 3, them) and not public._cx_att(b, 2, them) then out := out || 'e1c1'::text; end if;
  elsif side = 'b' and substr(b, 61, 1) = 'k' and not public._cx_att(b, 60, them) then
    if strpos(cas, 'k') > 0 and substr(b, 64, 1) = 'r' and substr(b, 62, 2) = '..' and not public._cx_att(b, 61, them) and not public._cx_att(b, 62, them) then out := out || 'e8g8'::text; end if;
    if strpos(cas, 'q') > 0 and substr(b, 57, 1) = 'r' and substr(b, 58, 3) = '...' and not public._cx_att(b, 59, them) and not public._cx_att(b, 58, them) then out := out || 'e8c8'::text; end if;
  end if;
  return out;
end; $$;

-- Main satu move UCI (yang dah disemak sah) dan pulang FEN baru.
-- En passant ditanda hanya bila ada pawn lawan di sebelah (sama macam chess.js, penting untuk kira ulang 3 kali).
create or replace function public._cx_play(fen text, uci text) returns text language plpgsql immutable set search_path = '' as $$
declare
  b text := public._cx_board(fen);
  side text := split_part(fen, ' ', 2);
  cas text := split_part(fen, ' ', 3);
  ep text := split_part(fen, ' ', 4);
  half int := split_part(fen, ' ', 5)::int;
  fulln int := split_part(fen, ' ', 6)::int;
  i int := public._cx_sq(substr(uci, 1, 2));
  j int := public._cx_sq(substr(uci, 3, 2));
  promo text := substr(uci, 5, 1);
  pc text := substr(b, i + 1, 1);
  cap text := substr(b, j + 1, 1);
  up int := case when side = 'w' then 1 else -1 end;
  nep text := '-'; adj text := case when side = 'w' then 'p' else 'P' end; s int;
begin
  b := public._cx_set(public._cx_set(b, j, pc), i, '.');
  if lower(pc) = 'p' then
    if ep <> '-' and j = public._cx_sq(ep) and cap = '.' then
      b := public._cx_set(b, j - 8 * up, '.');
    end if;
    if promo <> '' then b := public._cx_set(b, j, case when side = 'w' then upper(promo) else lower(promo) end); end if;
    if abs(j - i) = 16 then
      if (j % 8 > 0 and substr(b, j, 1) = adj) or (j % 8 < 7 and substr(b, j + 2, 1) = adj) then
        nep := public._cx_name(i + 8 * up);
      end if;
    end if;
  elsif lower(pc) = 'k' and abs(j - i) = 2 then
    -- castling: alih rook sekali
    if j = i + 2 then b := public._cx_set(public._cx_set(b, i + 1, substr(b, i + 4, 1)), i + 3, '.');
    else b := public._cx_set(public._cx_set(b, i - 1, substr(b, i - 3, 1)), i - 4, '.'); end if;
  end if;
  -- hak castling hilang bila king atau rook bergerak, atau rook dimakan di petak asal
  foreach s in array array[i, j] loop
    if s = 4 then cas := translate(cas, 'KQ', ''); end if;
    if s = 60 then cas := translate(cas, 'kq', ''); end if;
    if s = 0 then cas := translate(cas, 'Q', ''); end if;
    if s = 7 then cas := translate(cas, 'K', ''); end if;
    if s = 56 then cas := translate(cas, 'q', ''); end if;
    if s = 63 then cas := translate(cas, 'k', ''); end if;
  end loop;
  if cas = '' then cas := '-'; end if;
  half := case when lower(pc) = 'p' or cap <> '.' then 0 else half + 1 end;
  if side = 'b' then fulln := fulln + 1; end if;
  return public._cx_place(b) || ' ' || case when side = 'w' then 'b' else 'w' end || ' ' || cas || ' ' || nep || ' ' || half || ' ' || fulln;
end; $$;

-- Kunci posisi untuk ulang 3 kali: papan, giliran, castling, en passant.
create or replace function public._cx_key(fen text) returns text language sql immutable set search_path = '' as $$
  select split_part(fen, ' ', 1) || ' ' || split_part(fen, ' ', 2) || ' ' || split_part(fen, ' ', 3) || ' ' || split_part(fen, ' ', 4);
$$;

-- Piece tak cukup untuk checkmate (sama macam chess.js): K lawan K, K + satu knight atau bishop lawan K,
-- atau semua piece lain bishop dan semuanya atas petak warna sama.
create or replace function public._cx_bare(b text) returns boolean language plpgsql immutable set search_path = '' as $$
declare i int; c text; n int := 0; nb int := 0; nn int := 0; col int; light int := 0; dark int := 0;
begin
  for i in 0..63 loop
    c := lower(substr(b, i + 1, 1));
    continue when c = '.' or c = 'k';
    n := n + 1;
    if c = 'b' then nb := nb + 1; col := (i % 8 + i / 8) % 2; if col = 0 then dark := dark + 1; else light := light + 1; end if;
    elsif c = 'n' then nn := nn + 1; end if;
  end loop;
  if n = 0 then return true; end if;
  if n = 1 and (nb = 1 or nn = 1) then return true; end if;
  if n = nb and (dark = 0 or light = 0) then return true; end if;
  return false;
end; $$;

-- Game habis? Pulang sebab (mat, stalemate, bahan, ulang, 50) atau null. keys = kunci semua posisi setakat ni (termasuk sekarang).
create or replace function public._cx_end(fen text, keys text[]) returns text language plpgsql immutable set search_path = '' as $$
declare b text := public._cx_board(fen); side text := split_part(fen, ' ', 2); k text := public._cx_key(fen);
begin
  if cardinality(public._cx_moves(fen)) = 0 then
    return case when public._cx_check(b, side) then 'mat' else 'stalemate' end;
  end if;
  if public._cx_bare(b) then return 'bahan'; end if;
  if (select count(*) from unnest(keys) x where x = k) >= 3 then return 'ulang'; end if;
  if split_part(fen, ' ', 5)::int >= 100 then return '50'; end if;
  return null;
end; $$;

do $$ declare f text; begin
  foreach f in array array['_cx_board(text)', '_cx_place(text)', '_cx_sq(text)', '_cx_name(int)', '_cx_att(text, int, text)', '_cx_set(text, int, text)',
    '_cx_check(text, text)', '_cx_moves(text)', '_cx_play(text, text)', '_cx_key(text)', '_cx_bare(text)', '_cx_end(text, text[])'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
