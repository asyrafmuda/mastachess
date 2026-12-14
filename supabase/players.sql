-- Masta Chess: akaun bukan untuk parent je. Sesiapa boleh daftar dan main sendiri.
-- is_self = profil pemain untuk pemilik akaun sendiri (bukan anak).
alter table public.kids add column if not exists is_self boolean not null default false;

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
        'name', nullif(u.raw_user_meta_data->>'name', ''),
        'created', u.created_at,
        'seen', u.last_sign_in_at,
        'kids', coalesce((
          select jsonb_agg(jsonb_build_object(
            'user', k.username,
            'name', k.summary->>'name',
            'self', k.is_self,
            'created', k.created_at,
            'sync', k.data_at,
            'last', k.summary->>'last',
            'week', (k.summary->>'week')::int,
            'rating', (k.summary->'pz'->>'r')::int,
            'solved', (k.summary->'pz'->>'ok')::int,
            'lines', (k.summary->>'lines')::int,
            'games', (k.summary->>'games')::int
          ) order by k.is_self desc, k.created_at)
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
