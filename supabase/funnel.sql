-- Masta Chess: corong ke Pro untuk admin (#admin, Ringkasan). Run dalam Supabase SQL Editor lepas pro.sql.
-- Selamat untuk run semula.
--
-- Satu baris setiap akaun (bukan setiap pemain). Langkah:
--   signup   daftar akaun
--   player   ada sekurang-kurangnya satu pemain
--   practice pemain berlatih sekurang-kurangnya sehari (puzzle, drill, game atau endgame)
--   return   berlatih 2 hari berbeza atau lebih (datang balik)
--   lock     jumpa ciri Pro yang dikunci (data.funnel.lock, direkod oleh app sejak Dis 2026)
--   pro_page buka page Pro (data.funnel.pro)
--   receipt  hantar resit
--   paid     jadi Pro
-- Setiap langkah dikira terkumpul: akaun yang sampai langkah lebih jauh dikira juga untuk langkah sebelum.
-- days > 0: akaun yang daftar dalam sekian hari je. 0: semua akaun.

create or replace function public.admin_funnel(days int default 0) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare since timestamptz := case when coalesce(days, 0) > 0 then now() - make_interval(days => days) else '-infinity'::timestamptz end;
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;
  return (
    with u as (
      select id from auth.users where email like '%@masta-chess.pages.dev' and created_at >= since
    ),
    k as (
      select k.parent_id, k.data from public.kids k join u on u.id = k.parent_id
    ),
    kd as (  -- berapa hari setiap pemain betul-betul berlatih
      select k.parent_id, k.data,
        (select count(*) from jsonb_each(case when jsonb_typeof(k.data->'days') = 'object' then k.data->'days' else '{}'::jsonb end) e
          where jsonb_typeof(e.value) = 'object'
            and coalesce((e.value->>'puz')::numeric, 0) + coalesce((e.value->>'drill')::numeric, 0)
              + coalesce((e.value->>'game')::numeric, 0) + coalesce((e.value->>'end')::numeric, 0) > 0) as act
      from k
    ),
    a as (
      select u.id,
        exists (select 1 from k where k.parent_id = u.id) as s_player,
        coalesce((select max(act) from kd where kd.parent_id = u.id), 0) as act,
        exists (select 1 from k where k.parent_id = u.id and jsonb_typeof(k.data->'funnel') = 'object' and k.data->'funnel' ? 'lock') as s_lock,
        exists (select 1 from k where k.parent_id = u.id and jsonb_typeof(k.data->'funnel') = 'object' and k.data->'funnel' ? 'pro') as s_page,
        exists (select 1 from public.pro_requests r where r.uid = u.id) as s_receipt,
        exists (select 1 from public.pro_users p where p.uid = u.id) as s_paid
      from u
    ),
    c as (  -- terkumpul: sampai langkah ni atau lebih jauh
      select
        s_paid as paid,
        s_paid or s_receipt as receipt,
        s_paid or s_receipt or s_page as pro_page,
        s_paid or s_receipt or s_page or s_lock as lk,
        s_paid or s_receipt or s_page or s_lock or act >= 2 as ret,
        s_paid or s_receipt or s_page or s_lock or act >= 1 as practice,
        s_paid or s_receipt or s_page or s_lock or act >= 1 or s_player as player
      from a
    )
    select jsonb_build_object('days', coalesce(days, 0), 'steps', jsonb_build_array(
      jsonb_build_object('k', 'signup', 'n', (select count(*) from c)),
      jsonb_build_object('k', 'player', 'n', (select count(*) from c where player)),
      jsonb_build_object('k', 'practice', 'n', (select count(*) from c where practice)),
      jsonb_build_object('k', 'return', 'n', (select count(*) from c where ret)),
      jsonb_build_object('k', 'lock', 'n', (select count(*) from c where lk)),
      jsonb_build_object('k', 'pro_page', 'n', (select count(*) from c where pro_page)),
      jsonb_build_object('k', 'receipt', 'n', (select count(*) from c where receipt)),
      jsonb_build_object('k', 'paid', 'n', (select count(*) from c where paid))
    ))
  );
end; $$;
revoke all on function public.admin_funnel(int) from public, anon;
grant execute on function public.admin_funnel(int) to authenticated;
