-- Masta Chess: akaun parent (Supabase Auth, login guna no phone) dan profil anak.
-- Run sekali dalam Supabase SQL Editor. Selamat untuk run semula.

create table if not exists public.kids (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  username text not null,
  summary jsonb not null default '{}'::jsonb,   -- ringkasan progress untuk parent (rating puzzle, line hafal, dll.)
  data jsonb,                                   -- semua progress (sama macam simpanan dalam browser)
  data_at timestamptz,                          -- bila progress terakhir dihantar
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint kids_username_format check (username ~ '^[a-z0-9_]{3,20}$')
);
create unique index if not exists kids_username_key on public.kids (username);
create index if not exists kids_parent_idx on public.kids (parent_id);

-- Parent cuma nampak dan ubah anak sendiri.
alter table public.kids enable row level security;
drop policy if exists "parent baca anak sendiri" on public.kids;
drop policy if exists "parent tambah anak" on public.kids;
drop policy if exists "parent kemas kini anak" on public.kids;
drop policy if exists "parent padam anak" on public.kids;
create policy "parent baca anak sendiri" on public.kids for select to authenticated using (parent_id = (select auth.uid()));
create policy "parent tambah anak" on public.kids for insert to authenticated with check (parent_id = (select auth.uid()));
create policy "parent kemas kini anak" on public.kids for update to authenticated using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));
create policy "parent padam anak" on public.kids for delete to authenticated using (parent_id = (select auth.uid()));
revoke all on public.kids from anon;
grant select, insert, update, delete on public.kids to authenticated;

-- updated_at dan data_at automatik (masa server, bukan masa phone). data_at berubah bila progress berubah je.
create or replace function public.kids_touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.data_at := case when new.data is null then null else now() end;
  elsif new.data is distinct from old.data then
    new.data_at := now();
  else
    new.data_at := old.data_at;
  end if;
  return new;
end; $$;
drop trigger if exists kids_touch on public.kids;
create trigger kids_touch before insert or update on public.kids for each row execute function public.kids_touch();

-- Had 10 anak setiap parent.

create or replace function public.kids_limit() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.kids where parent_id = new.parent_id) >= 10 then
    raise exception 'Had 10 anak untuk satu akaun' using errcode = 'P0001';
  end if;
  return new;
end; $$;
drop trigger if exists kids_limit on public.kids;
create trigger kids_limit before insert on public.kids for each row execute function public.kids_limit();

-- Semak username dah diambil atau belum, tanpa dedah data anak orang lain.
create or replace function public.username_free(u text) returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.kids where username = lower(u));
$$;
revoke all on function public.username_free(text) from public;
grant execute on function public.username_free(text) to anon, authenticated;

-- Untuk admin (dashboard je, bukan untuk app): berapa parent, berapa anak, berapa aktif 7 hari.
create or replace view public.admin_stats with (security_invoker = true) as
  select
    (select count(*) from auth.users) as parents,
    (select count(*) from public.kids) as kids,
    (select count(*) from public.kids where data_at > now() - interval '7 days') as kids_active_7d;
revoke all on public.admin_stats from anon, authenticated;

-- Parent padam akaun sendiri (dan semua anak, sebab on delete cascade) dari page Akaun.
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Belum log masuk' using errcode = '28000';
  end if;
  delete from auth.users where id = auth.uid();
end; $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
