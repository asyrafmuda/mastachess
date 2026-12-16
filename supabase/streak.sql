-- Masta Chess: ranking kawan mingguan. Run dalam Supabase SQL Editor lepas schema.sql dan players.sql.
-- Selamat untuk run semula.
--
-- Streak, freeze, XP dan lencana dikira dalam app (src/core/streak.js) dan dihantar dalam kids.summary->'sk'
-- bersama progress biasa. Fail ni cuma tambah:
-- - kod kawan untuk setiap pemain (8 aksara, dikongsi di luar app), dan senarai kawan (perlu dua-dua pihak setuju)
-- - ranking minggu ni (Isnin hingga Ahad, waktu Malaysia) untuk pemain dan kawan dia sahaja
-- - pilihan parent untuk sorok anak dari ranking (kids.board_on)
-- Keselamatan: tiada carian nama, tiada chat. Ranking cuma tunjuk username, XP minggu dan streak.
-- Semua akses melalui fungsi di bawah, yang semak pemain tu milik akaun yang log masuk.

alter table public.kids add column if not exists friend_code text;
alter table public.kids add column if not exists board_on boolean not null default true;
create unique index if not exists kids_friend_code_key on public.kids (friend_code) where friend_code is not null;

-- Satu baris setiap pasangan, id kecil dulu (a < b). pending = belum diterima.
create table if not exists public.friendships (
  a uuid not null references public.kids (id) on delete cascade,
  b uuid not null references public.kids (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  requested_by uuid not null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  primary key (a, b),
  constraint friendships_order check (a < b),
  constraint friendships_requester check (requested_by = a or requested_by = b)
);
create index if not exists friendships_b_idx on public.friendships (b);
-- Tiada policy: tiada siapa boleh baca atau ubah terus, hanya melalui fungsi.
alter table public.friendships enable row level security;
revoke all on public.friendships from anon, authenticated;

-- Pemain ni milik akaun yang log masuk? Kalau tak, ralat.
create or replace function public._my_kid(k uuid) returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Belum log masuk' using errcode = '28000';
  end if;
  if not exists (select 1 from public.kids where id = k and parent_id = auth.uid()) then
    raise exception 'Pemain ni bukan dalam akaun kau' using errcode = '42501';
  end if;
end; $$;
revoke all on function public._my_kid(uuid) from public, anon, authenticated;

-- Isnin minggu ni, waktu Malaysia.
create or replace function public._week_start(d date) returns date language sql immutable set search_path = '' as $$
  select d - (extract(isodow from d)::int - 1);
$$;
revoke all on function public._week_start(date) from public, anon, authenticated;
create or replace function public._my_today() returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Kuala_Lumpur')::date;
$$;
revoke all on function public._my_today() from public, anon, authenticated;

-- Nombor dari summary (app yang hantar). Bukan nombor: 0.
create or replace function public._num(j jsonb) returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(j) = 'number' then (j #>> '{}')::numeric else 0 end;
$$;
revoke all on function public._num(jsonb) from public, anon, authenticated;

-- XP minggu w dari summary: sk.w/xp = minggu terakhir app main, sk.pw/pxp = minggu sebelum tu.
-- Had 2100 (300 sehari x 7) supaya nombor pelik tak naik ke atas.
create or replace function public._week_xp(s jsonb, w date) returns int language sql immutable set search_path = '' as $$
  select least(2100, greatest(0, case
    when s->'sk'->>'w' = w::text then public._num(s->'sk'->'xp')
    when s->'sk'->>'pw' = w::text then public._num(s->'sk'->'pxp')
    else 0 end))::int;
$$;
revoke all on function public._week_xp(jsonb, date) from public, anon, authenticated;
create or replace function public._week_at(s jsonb, w date) returns numeric language sql immutable set search_path = '' as $$
  select case
    when s->'sk'->>'w' = w::text then public._num(s->'sk'->'at')
    when s->'sk'->>'pw' = w::text then public._num(s->'sk'->'pat')
    else 0 end;
$$;
revoke all on function public._week_at(jsonb, date) from public, anon, authenticated;
-- Streak yang masih hidup hari ni (app hantar 'until' = hari terakhir streak hidup kalau tak main lagi).
create or replace function public._streak(s jsonb, today date) returns int language sql immutable set search_path = '' as $$
  select case when (s->'sk'->>'until') ~ '^\d{4}-\d{2}-\d{2}$' and (s->'sk'->>'until')::date >= today
    then least(100000, greatest(0, public._num(s->'sk'->'cur')))::int else 0 end;
$$;
revoke all on function public._streak(jsonb, date) from public, anon, authenticated;

-- Kod kawan pemain (dibuat bila diminta kali pertama). Huruf dan nombor yang tak mengelirukan (tiada O, 0, I, 1).
create or replace function public.friend_code(kid uuid) returns text language plpgsql security definer set search_path = '' as $$
declare c text; abc constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  perform public._my_kid(kid);
  select friend_code into c from public.kids where id = kid;
  if c is not null then return c; end if;
  loop
    c := '';
    for i in 1..8 loop c := c || substr(abc, 1 + floor(random() * 32)::int, 1); end loop;
    begin
      update public.kids set friend_code = c where id = kid;
      return c;
    exception when unique_violation then
      -- kod dah diambil: cuba lagi
    end;
  end loop;
end; $$;
revoke all on function public.friend_code(uuid) from public, anon;
grant execute on function public.friend_code(uuid) to authenticated;

-- Tambah kawan guna kod dia. Pulang: 'sent' (tunggu dia terima), 'accepted' (dia dah hantar dulu, terus jadi kawan),
-- 'already' (dah kawan).
create or replace function public.friend_add(kid uuid, code text) returns text language plpgsql security definer set search_path = '' as $$
declare other uuid; lo uuid; hi uuid; r public.friendships;
begin
  perform public._my_kid(kid);
  select id into other from public.kids where friend_code = upper(btrim(coalesce(code, '')));
  if other is null then
    raise exception 'Kod kawan tak jumpa. Semak semula.' using errcode = 'P0002';
  end if;
  if other = kid then
    raise exception 'Tu kod kau sendiri.' using errcode = '22023';
  end if;
  lo := least(kid, other); hi := greatest(kid, other);
  select * into r from public.friendships where a = lo and b = hi for update;
  if found then
    if r.status = 'accepted' then return 'already'; end if;
    if r.requested_by = kid then return 'sent'; end if;
    update public.friendships set status = 'accepted', accepted_at = now() where a = lo and b = hi;
    return 'accepted';
  end if;
  if (select count(*) from public.friendships where (a = kid or b = kid) and status = 'accepted') >= 50 then
    raise exception 'Had 50 kawan.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.friendships where requested_by = kid and status = 'pending') >= 20 then
    raise exception 'Terlalu banyak jemputan belum dijawab.' using errcode = 'P0001';
  end if;
  insert into public.friendships (a, b, requested_by) values (lo, hi, kid);
  return 'sent';
end; $$;
revoke all on function public.friend_add(uuid, text) from public, anon;
grant execute on function public.friend_add(uuid, text) to authenticated;

-- Jawab jemputan dari pemain lain: terima atau tolak (tolak = buang jemputan, dia tak diberitahu).
create or replace function public.friend_respond(kid uuid, other uuid, ok boolean) returns text language plpgsql security definer set search_path = '' as $$
declare lo uuid := least(kid, other); hi uuid := greatest(kid, other);
begin
  perform public._my_kid(kid);
  if not exists (select 1 from public.friendships where a = lo and b = hi and status = 'pending' and requested_by = other) then
    raise exception 'Jemputan ni dah tak ada.' using errcode = 'P0002';
  end if;
  if ok then
    if (select count(*) from public.friendships where (a = kid or b = kid) and status = 'accepted') >= 50 then
      raise exception 'Had 50 kawan.' using errcode = 'P0001';
    end if;
    update public.friendships set status = 'accepted', accepted_at = now() where a = lo and b = hi;
    return 'accepted';
  end if;
  delete from public.friendships where a = lo and b = hi;
  return 'declined';
end; $$;
revoke all on function public.friend_respond(uuid, uuid, boolean) from public, anon;
grant execute on function public.friend_respond(uuid, uuid, boolean) to authenticated;

-- Buang kawan, atau batal jemputan. Dia tak diberitahu, dan hilang dari ranking dua-dua pihak serta-merta.
create or replace function public.friend_remove(kid uuid, other uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public._my_kid(kid);
  delete from public.friendships where a = least(kid, other) and b = greatest(kid, other);
end; $$;
revoke all on function public.friend_remove(uuid, uuid) from public, anon;
grant execute on function public.friend_remove(uuid, uuid) to authenticated;

-- Senarai kawan dan jemputan (username je). status: accepted, in (dia jemput kau), out (kau jemput dia).
create or replace function public.friend_list(kid uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._my_kid(kid);
  return jsonb_build_object(
    'code', (select friend_code from public.kids where id = kid),
    'board_on', (select board_on from public.kids where id = kid),
    'friends', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', k.id, 'user', k.username,
        'status', case when f.status = 'accepted' then 'accepted' when f.requested_by = kid then 'out' else 'in' end
      ) order by f.status, k.username)
      from public.friendships f
      join public.kids k on k.id = case when f.a = kid then f.b else f.a end
      where f.a = kid or f.b = kid
    ), '[]'::jsonb));
end; $$;
revoke all on function public.friend_list(uuid) from public, anon;
grant execute on function public.friend_list(uuid) to authenticated;

-- Ranking satu minggu untuk pemain ni dan kawan (yang tak disorok parent). Susunan: XP tertinggi, lepas tu siapa
-- capai jumlah tu dulu, lepas tu username. Pemain 0 XP di bawah tanpa nombor tempat.
create or replace function public._board(kid uuid, w date) returns jsonb language sql stable security definer set search_path = '' as $$
  with m as (
    select k.id, k.username, k.summary from public.kids k where k.id = kid and k.board_on
    union all
    select k.id, k.username, k.summary
    from public.friendships f join public.kids k on k.id = case when f.a = kid then f.b else f.a end
    where (f.a = kid or f.b = kid) and f.status = 'accepted' and k.board_on
  ), x as (
    select id, username, public._week_xp(summary, w) as xp, public._week_at(summary, w) as at,
      public._streak(summary, public._my_today()) as streak
    from m
  ), r as (
    select x.*, case when xp > 0 then row_number() over (order by (xp > 0) desc, xp desc, at asc, username asc) end as rank from x
  )
  select coalesce(jsonb_agg(jsonb_build_object('user', username, 'me', id = kid, 'xp', xp, 'streak', streak, 'rank', rank)
    order by rank nulls last, username), '[]'::jsonb)
  from r;
$$;
revoke all on function public._board(uuid, date) from public, anon, authenticated;

-- Ranking minggu ni, dan tempat pemain ni minggu lepas (untuk lencana Tiga Teratas dan Juara Geng).
create or replace function public.friend_board(kid uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare w date := public._week_start(public._my_today()); prev jsonb;
begin
  perform public._my_kid(kid);
  if not (select board_on from public.kids where id = kid) then
    return jsonb_build_object('off', true, 'week', w);
  end if;
  prev := public._board(kid, w - 7);
  return jsonb_build_object(
    'off', false, 'week', w, 'today', public._my_today(),
    'rows', public._board(kid, w),
    'prev', jsonb_build_object(
      'week', w - 7,
      'rank', (select (e->>'rank')::int from jsonb_array_elements(prev) e where (e->>'me')::boolean),
      'players', (select count(*) from jsonb_array_elements(prev) e where (e->>'xp')::int > 0)),
    'friends', (select count(*) from public.friendships where (a = kid or b = kid) and status = 'accepted'));
end; $$;
revoke all on function public.friend_board(uuid) from public, anon;
grant execute on function public.friend_board(uuid) to authenticated;
