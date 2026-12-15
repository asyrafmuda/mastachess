-- Masta Chess: harga Pro RM19 dan ranking puzzle (#ranking). Run dalam Supabase SQL Editor lepas pro.sql.
-- Selamat untuk run semula.

-- ───────── Harga Pro ─────────
-- App baca harga dari public_settings().pro_price. Akaun yang dah bayar harga lama kekal Pro.
insert into public.settings (key, value, updated_at) values ('pro_price', '19', now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
alter table public.pro_requests alter column amount set default 19;

-- Resit baru direkod dengan harga semasa (untuk jumlah RM dalam admin).
create or replace function public.pro_request(receipt text, note text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); p text := btrim(coalesce(receipt, '')); n text := left(btrim(coalesce(note, '')), 200); pend uuid;
  price numeric := coalesce(nullif((select value from public.settings where key = 'pro_price'), '')::numeric, 19);
begin
  if me is null then
    raise exception 'Belum log masuk' using errcode = '28000';
  end if;
  if exists (select 1 from public.pro_users where uid = me) then
    raise exception 'Akaun ni dah Pro' using errcode = 'P0002';
  end if;
  if p !~ ('^' || me::text || '/[A-Za-z0-9._-]{1,80}$') then
    raise exception 'Fail resit tak sah' using errcode = '22023';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'receipts' and o.name = p) then
    raise exception 'Resit tak jumpa. Upload semula.' using errcode = '22023';
  end if;
  if (select count(*) from public.pro_requests where uid = me and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Terlalu banyak cubaan hari ni' using errcode = 'P0003';
  end if;
  select id into pend from public.pro_requests where uid = me and status = 'pending' order by created_at desc limit 1;
  if pend is not null then
    update public.pro_requests set receipt = p, note = n, amount = price, created_at = now() where id = pend;
  else
    insert into public.pro_requests (uid, receipt, note, amount) values (me, p, n, price);
  end if;
  return public.my_pro();
end; $$;
revoke all on function public.pro_request(text, text) from public, anon;
grant execute on function public.pro_request(text, text) to authenticated;

-- ───────── Ranking puzzle ─────────
-- Baca dari kids.summary (app hantar bersama progress): pz.r rating, pz.n puzzle rating dibuat,
-- wk minggu semasa (tarikh Isnin, waktu Malaysia), up rating naik minggu tu, hide pemain sorok diri.
-- Masuk ranking: sekurang-kurangnya 20 puzzle rating dan tak sorok. Tunjuk username je, bukan nama atau no phone.
-- me: id pemain (kids.id) untuk kedudukan sendiri. Cuma pemilik tahu id ni.
create or replace function public.leaderboard(me uuid default null) returns jsonb language sql stable security definer set search_path = '' as $$
  with wk as (
    select (date_trunc('week', now() at time zone 'Asia/Kuala_Lumpur'))::date::text as d
  ),
  p as (
    select k.id, k.username as u,
      coalesce(k.summary->>'hide', '') = 'true' as hide,
      coalesce(round((k.summary->'pz'->>'r')::numeric)::int, 1000) as r,
      coalesce(round((k.summary->'pz'->>'n')::numeric)::int, 0) as n,
      case when k.summary->>'wk' = (select d from wk) then greatest(coalesce(round((k.summary->>'up')::numeric)::int, 0), 0) else 0 end as up,
      exists (select 1 from public.pro_users pu where pu.uid = k.parent_id) as pro
    from public.kids k
  ),
  e as (select * from p where not hide and n >= 20)
  select jsonb_build_object(
    'top', coalesce((select jsonb_agg(jsonb_build_object('u', t.u, 'r', t.r, 'n', t.n, 'up', t.up, 'pro', t.pro) order by t.r desc, t.n desc, t.u)
      from (select * from e order by r desc, n desc, u limit 50) t), '[]'::jsonb),
    'week', coalesce((select jsonb_agg(jsonb_build_object('u', t.u, 'r', t.r, 'n', t.n, 'up', t.up, 'pro', t.pro) order by t.up desc, t.r desc, t.u)
      from (select * from e where up > 0 order by up desc, r desc, u limit 20) t), '[]'::jsonb),
    'players', (select count(*) from e),
    'wk', (select d from wk),
    'me', (select jsonb_build_object('u', m.u, 'r', m.r, 'n', m.n, 'up', m.up, 'hide', m.hide,
        'rank', case when m.hide or m.n < 20 then null else (select count(*) from e where e.r > m.r) + 1 end)
      from p m where me is not null and m.id = me)
  );
$$;
revoke all on function public.leaderboard(uuid) from public;
grant execute on function public.leaderboard(uuid) to anon, authenticated;
