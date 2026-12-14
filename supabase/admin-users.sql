-- Masta Chess: senarai pengguna untuk admin, dan tutup claim_admin.
-- Jalankan dalam Supabase SQL Editor selepas admin.sql.

-- 1. Tutup cara jadi admin dari app. Admin hanya ditambah dari SQL Editor:
--    insert into public.admins(uid) select id from auth.users where email = '<emel>';
drop function if exists public.claim_admin();

-- 2. Senarai parent dan anak. Admin sahaja.
create or replace function public.admin_users()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(p order by (p->>'created') desc)
    from (
      select jsonb_build_object(
        'phone', split_part(u.email, '@', 1),
        'created', u.created_at,
        'seen', u.last_sign_in_at,
        'kids', coalesce((
          select jsonb_agg(jsonb_build_object(
            'user', k.username,
            'name', k.summary->>'name',
            'created', k.created_at,
            'sync', k.data_at,
            'last', k.summary->>'last',
            'week', (k.summary->>'week')::int,
            'rating', (k.summary->'pz'->>'r')::int,
            'solved', (k.summary->'pz'->>'ok')::int,
            'lines', (k.summary->>'lines')::int,
            'games', (k.summary->>'games')::int
          ) order by k.created_at)
          from public.kids k where k.parent_id = u.id
        ), '[]'::jsonb)
      ) as p
      from auth.users u
      where u.email like '%@masta-chess.pages.dev'
    ) s
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.admin_users() from public, anon;
grant execute on function public.admin_users() to authenticated;
