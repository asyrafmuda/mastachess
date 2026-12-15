-- Masta Pro: bayar RM10 sekali (seumur hidup) untuk satu akaun, semua pemain dalam akaun tu dapat Pro.
-- Cara bayar: pengguna scan QR (admin upload dalam #admin), bayar, upload resit. Admin semak dan approve dalam #admin.
-- Run dalam Supabase SQL Editor lepas schema.sql dan admin.sql. Selamat untuk run semula.

-- ───────── Table ─────────
-- Permintaan Pro: satu baris setiap resit yang dihantar.
create table if not exists public.pro_requests (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null default auth.uid() references auth.users (id) on delete cascade,
  receipt text not null,                         -- path fail dalam bucket 'receipts': <uid>/<nama fail>
  note text not null default '',                 -- nota dari pengguna, contoh nama pembayar atau no rujukan
  amount numeric(8, 2) not null default 10,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reason text not null default '',               -- sebab ditolak, ditunjuk kepada pengguna
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references auth.users (id) on delete set null
);
create index if not exists pro_requests_uid_idx on public.pro_requests (uid);
create index if not exists pro_requests_status_idx on public.pro_requests (status, created_at);

-- Akaun yang dah Pro. Buang baris = tarik balik Pro.
create table if not exists public.pro_users (
  uid uuid primary key references auth.users (id) on delete cascade,
  since timestamptz not null default now(),
  request_id uuid references public.pro_requests (id) on delete set null,
  by_admin uuid references auth.users (id) on delete set null
);

-- Tiada policy: pengguna dan admin cuma boleh guna fungsi di bawah.
alter table public.pro_requests enable row level security;
alter table public.pro_users enable row level security;
revoke all on public.pro_requests from anon, authenticated;
revoke all on public.pro_users from anon, authenticated;

-- ───────── Storage ─────────
-- receipts: resit bayaran (private). Pengguna upload ke folder <uid>/ sendiri. Pengguna dan admin boleh baca.
-- masta-public: gambar awam (QR bayaran). Sesiapa boleh tengok, admin je boleh upload.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 6291456, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('masta-public', 'masta-public', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "resit upload sendiri" on storage.objects;
drop policy if exists "resit baca sendiri atau admin" on storage.objects;
drop policy if exists "gambar awam admin upload" on storage.objects;
create policy "resit upload sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "resit baca sendiri atau admin" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_admin()));
create policy "gambar awam admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'masta-public' and public.is_admin());

-- ───────── Setting awam ─────────
-- public_settings() (dari admin.sql) ditambah: QR bayaran, nota bayaran dan harga.
create or replace function public.public_settings() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'community_link', coalesce((select value from public.settings where key = 'community_link'), ''),
    'pro_qr', coalesce((select value from public.settings where key = 'pro_qr'), ''),
    'pro_note', coalesce((select value from public.settings where key = 'pro_note'), ''),
    'pro_price', coalesce((select value from public.settings where key = 'pro_price'), '10')
  );
$$;
revoke all on function public.public_settings() from public;
grant execute on function public.public_settings() to anon, authenticated;

-- Admin tukar QR (path dalam bucket masta-public) dan nota bayaran (contoh nama bank dan nama penerima).
create or replace function public.admin_set_pro(qr text, note text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare q text := btrim(coalesce(qr, '')); n text := btrim(coalesce(note, ''));
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;
  if q <> '' and q !~ '^[A-Za-z0-9._/-]{1,200}$' then
    raise exception 'Nama fail QR tak sah' using errcode = '22023';
  end if;
  if length(n) > 300 then
    raise exception 'Nota terlalu panjang' using errcode = '22023';
  end if;
  insert into public.settings (key, value, updated_at) values ('pro_qr', q, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into public.settings (key, value, updated_at) values ('pro_note', n, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  return public.public_settings();
end; $$;
revoke all on function public.admin_set_pro(text, text) from public, anon;
grant execute on function public.admin_set_pro(text, text) to authenticated;

-- ───────── Untuk pengguna ─────────
-- Status Pro akaun sendiri, dan permintaan terakhir (untuk tunjuk "tengah disemak" atau sebab ditolak).
create or replace function public.my_pro() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Belum log masuk' using errcode = '28000';
  end if;
  return jsonb_build_object(
    'pro', exists (select 1 from public.pro_users where uid = me),
    'since', (select since from public.pro_users where uid = me),
    'request', (select jsonb_build_object('id', r.id, 'status', r.status, 'reason', r.reason, 'at', r.created_at, 'decided', r.decided_at)
      from public.pro_requests r where r.uid = me order by r.created_at desc limit 1)
  );
end; $$;
revoke all on function public.my_pro() from public, anon;
grant execute on function public.my_pro() to authenticated;

-- Hantar resit. Fail mesti dah diupload ke receipts/<uid>/. Kalau ada permintaan yang masih disemak,
-- resit baru ganti yang lama (contoh tersalah gambar). Paling banyak 5 kali sehari.
create or replace function public.pro_request(receipt text, note text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); p text := btrim(coalesce(receipt, '')); n text := left(btrim(coalesce(note, '')), 200); pend uuid;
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
    update public.pro_requests set receipt = p, note = n, created_at = now() where id = pend;
  else
    insert into public.pro_requests (uid, receipt, note) values (me, p, n);
  end if;
  return public.my_pro();
end; $$;
revoke all on function public.pro_request(text, text) from public, anon;
grant execute on function public.pro_request(text, text) to authenticated;

-- ───────── Untuk admin ─────────
-- Senarai permintaan (yang belum disemak dulu) dan semua akaun Pro, dengan no phone dan nama.
create or replace function public.admin_pro_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'requests', coalesce((select jsonb_agg(jsonb_build_object(
        'id', r.id, 'uid', r.uid, 'phone', split_part(u.email, '@', 1), 'name', nullif(u.raw_user_meta_data->>'name', ''),
        'receipt', r.receipt, 'note', r.note, 'amount', r.amount, 'status', r.status, 'reason', r.reason,
        'at', r.created_at, 'decided', r.decided_at,
        'players', (select jsonb_agg(coalesce(k.summary->>'name', k.username) order by k.is_self desc, k.created_at) from public.kids k where k.parent_id = r.uid)
      ) order by (r.status = 'pending') desc, r.created_at desc)
      from (select * from public.pro_requests order by (status = 'pending') desc, created_at desc limit 300) r
      join auth.users u on u.id = r.uid), '[]'::jsonb),
    'pro', coalesce((select jsonb_agg(jsonb_build_object(
        'uid', p.uid, 'phone', split_part(u.email, '@', 1), 'name', nullif(u.raw_user_meta_data->>'name', ''),
        'since', p.since, 'manual', p.request_id is null) order by p.since desc)
      from public.pro_users p join auth.users u on u.id = p.uid), '[]'::jsonb),
    'pending', (select count(*) from public.pro_requests where status = 'pending'),
    'pro_count', (select count(*) from public.pro_users),
    'pro_7d', (select count(*) from public.pro_users where since > now() - interval '7 days'),
    'revenue', (select coalesce(sum(r.amount), 0) from public.pro_users p join public.pro_requests r on r.id = p.request_id)
  );
end; $$;
revoke all on function public.admin_pro_list() from public, anon;
grant execute on function public.admin_pro_list() to authenticated;

-- Approve atau tolak satu permintaan. Approve = akaun tu terus Pro.
create or replace function public.admin_pro_decide(req uuid, ok boolean, why text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.pro_requests;
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;
  select * into r from public.pro_requests where id = req;
  if r.id is null then
    raise exception 'Permintaan tak jumpa' using errcode = 'P0004';
  end if;
  update public.pro_requests set status = case when ok then 'approved' else 'rejected' end,
    reason = case when ok then '' else left(btrim(coalesce(why, '')), 200) end,
    decided_at = now(), decided_by = auth.uid()
  where id = req;
  if ok then
    insert into public.pro_users (uid, request_id, by_admin) values (r.uid, r.id, auth.uid())
      on conflict (uid) do update set request_id = excluded.request_id, by_admin = excluded.by_admin;
  end if;
  return public.admin_pro_list();
end; $$;
revoke all on function public.admin_pro_decide(uuid, boolean, text) from public, anon;
grant execute on function public.admin_pro_decide(uuid, boolean, text) to authenticated;

-- Bagi Pro terus guna no phone (contoh bayar cara lain, hadiah, atau ganti akaun), atau tarik balik.
create or replace function public.admin_pro_set(phone text, on_ boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;
  -- admin_pro_set.phone: auth.users pun ada kolum phone, jadi nama parameter kena ditulis penuh.
  select u.id into target from auth.users u where u.email = regexp_replace(coalesce(admin_pro_set.phone, ''), '\D', '', 'g') || '@masta-chess.pages.dev';
  if target is null then
    raise exception 'Tiada akaun dengan no ni' using errcode = 'P0004';
  end if;
  if on_ then
    insert into public.pro_users (uid, by_admin) values (target, auth.uid()) on conflict (uid) do nothing;
  else
    delete from public.pro_users where uid = target;
  end if;
  return public.admin_pro_list();
end; $$;
revoke all on function public.admin_pro_set(text, boolean) from public, anon;
grant execute on function public.admin_pro_set(text, boolean) to authenticated;
