-- Masta Chess: harga launch Masta Pro. Run dalam Supabase SQL Editor lepas ranking.sql. Selamat untuk run semula.
--
-- settings:
--   pro_price  harga launch (sekarang 19)
--   pro_full   harga biasa lepas launch (39)
--   pro_end    bila harga launch tamat (ISO, waktu Malaysia)
-- Harga semasa = pro_price sebelum pro_end, pro_full lepas tu. Naik sendiri, tak perlu buat apa-apa.
-- App tunjuk RM39 dicoret, RM19 dan countdown sampai pro_end. Akaun yang bayar harga launch kekal Pro seumur hidup.
-- Nak tukar: ubah nilai dalam settings (contoh lanjut tarikh), atau kosongkan pro_end untuk buang promo.

insert into public.settings (key, value, updated_at) values
  ('pro_price', '19', now()),
  ('pro_full', '39', now()),
  ('pro_end', '2026-12-31T23:59:59+08:00', now())
on conflict (key) do update set value = excluded.value, updated_at = now();

-- Harga yang dikenakan sekarang.
create or replace function public.pro_price_now() returns numeric language plpgsql stable security definer set search_path = '' as $$
declare
  pr numeric := coalesce(nullif((select value from public.settings where key = 'pro_price'), '')::numeric, 19);
  fu numeric := nullif((select value from public.settings where key = 'pro_full'), '')::numeric;
  en timestamptz := nullif((select value from public.settings where key = 'pro_end'), '')::timestamptz;
begin
  if fu is not null and en is not null and now() >= en then
    return fu;
  end if;
  return pr;
end; $$;
revoke all on function public.pro_price_now() from public;
grant execute on function public.pro_price_now() to anon, authenticated;

-- public_settings(): pro_price ialah harga semasa. pro_full dan pro_end untuk harga dicoret dan countdown.
create or replace function public.public_settings() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'community_link', coalesce((select value from public.settings where key = 'community_link'), ''),
    'pro_qr', coalesce((select value from public.settings where key = 'pro_qr'), ''),
    'pro_note', coalesce((select value from public.settings where key = 'pro_note'), ''),
    'pro_price', public.pro_price_now()::text,
    'pro_full', coalesce((select value from public.settings where key = 'pro_full'), ''),
    'pro_end', coalesce((select value from public.settings where key = 'pro_end'), '')
  );
$$;
revoke all on function public.public_settings() from public;
grant execute on function public.public_settings() to anon, authenticated;

-- Resit direkod dengan harga semasa.
create or replace function public.pro_request(receipt text, note text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); p text := btrim(coalesce(receipt, '')); n text := left(btrim(coalesce(note, '')), 200); pend uuid;
  price numeric := public.pro_price_now();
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
