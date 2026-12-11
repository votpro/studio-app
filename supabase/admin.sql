-- =====================================================================
--  Platforma admin paneli — schema.sql-dən SONRA işə salın
--  Supabase Dashboard → SQL Editor → bu faylın hamısını yapışdırın → Run
--
--  Admin hesabı yaratmaq:
--    1) Authentication → Users → "Add user": e-poçt + şifrə
--    2) Aşağıdakı sətri öz e-poçtunuzla işə salın:
--       insert into public.platform_admins (user_id)
--       select id from auth.users where email = 'admin@sizin-domen.az';
-- =====================================================================

-- Adminlər: cədvəli heç kim birbaşa oxuya/yaza bilmir (yalnız SQL Editor)
create table if not exists public.platform_admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;
-- policy yoxdur => API üzərindən heç kim görmür

-- Giriş tarixçəsi: serverdə avtomatik yazılır, yalnız admin oxuyur
create table if not exists public.login_events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  at         timestamptz not null default now(),
  user_agent text,
  ip         text
);
create index if not exists login_events_user_at on public.login_events (user_id, at desc);
alter table public.login_events enable row level security;
-- policy yoxdur => istifadəçi öz girişlərini də, başqasınınkını da görmür

create or replace function private.is_platform_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.platform_admins where user_id = auth.uid())
$$;

-- Hər yeni sessiya (giriş) = bir qeyd. İstifadəçi bunu söndürə bilməz.
create or replace function private.on_session_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.login_events (user_id, at, user_agent, ip)
  values (new.user_id, coalesce(new.created_at, now()), new.user_agent, host(new.ip));
  return new;
exception when others then
  return new; -- giriş heç vaxt bu səbəbdən dayanmasın
end $$;
drop trigger if exists on_auth_session_created on auth.sessions;
create trigger on_auth_session_created after insert on auth.sessions
  for each row execute function private.on_session_created();

-- Platforma admini bütün müəssisələrdə sahib səlahiyyətindədir
create or replace function private.is_staff(p_studio uuid, p_roles text[] default array['owner','admin','instructor'])
returns boolean language sql stable security definer set search_path = public as $$
  select private.is_platform_admin() or exists (
    select 1 from public.studio_staff
    where studio_id = p_studio and user_id = auth.uid() and role = any(p_roles)
  )
$$;

-- Təsdiqi yalnız platforma admini (və SQL Editor) dəyişə bilər
create or replace function private.protect_verified()
returns trigger language plpgsql as $$
begin
  if new.is_verified is distinct from old.is_verified and current_user in ('authenticated','anon')
     and not private.is_platform_admin() then
    raise exception 'Studiyanı yalnız platforma təsdiq edə bilər';
  end if;
  return new;
end $$;

-- Admin bütün profilləri oxuya bilir
drop policy if exists "platform admin reads profiles" on public.profiles;
create policy "platform admin reads profiles" on public.profiles for select using (private.is_platform_admin());

-- ---------------------------------------------------------------------
-- Admin funksiyaları (hər biri əvvəlcə admin olub-olmadığını yoxlayır)
-- ---------------------------------------------------------------------
create or replace function public.admin_whoami()
returns boolean language sql stable security definer set search_path = public as $$
  select private.is_platform_admin()
$$;

create or replace function private.assert_admin()
returns void language plpgsql stable security definer set search_path = public as $$
begin
  if not private.is_platform_admin() then raise exception 'İcazə yoxdur'; end if;
end $$;

create or replace function public.admin_overview()
returns json language plpgsql stable security definer set search_path = public as $$
declare r json;
begin
  perform private.assert_admin();
  select json_build_object(
    'studios',      (select count(*) from studios),
    'verified',     (select count(*) from studios where is_verified),
    'users',        (select count(*) from profiles p where not exists (select 1 from platform_admins a where a.user_id = p.id)),
    'logins_today', (select count(*) from login_events e where e.at >= date_trunc('day', now() at time zone 'Asia/Baku') at time zone 'Asia/Baku'
                       and not exists (select 1 from platform_admins a where a.user_id = e.user_id)),
    'active_7d',    (select count(distinct user_id) from login_events e where e.at >= now() - interval '7 days'
                       and not exists (select 1 from platform_admins a where a.user_id = e.user_id)),
    'bookings_7d',  (select count(*) from bookings where created_at >= now() - interval '7 days'),
    'logins_by_day', (select json_agg(json_build_object('day', d::date, 'n', (
        select count(*) from login_events e where (e.at at time zone 'Asia/Baku')::date = d::date
          and not exists (select 1 from platform_admins a where a.user_id = e.user_id))) order by d)
      from generate_series((now() at time zone 'Asia/Baku')::date - 6, (now() at time zone 'Asia/Baku')::date, interval '1 day') d),
    'recent_logins', coalesce((select json_agg(x) from (
        select e.user_id, p.full_name, p.email, e.at, e.user_agent
        from login_events e join profiles p on p.id = e.user_id
        where not exists (select 1 from platform_admins a where a.user_id = e.user_id)
        order by e.at desc limit 12) x), '[]'::json)
  ) into r;
  return r;
end $$;

create or replace function public.admin_users(p_query text default '')
returns table (id uuid, full_name text, email text, phone text, created_at timestamptz,
               last_login timestamptz, login_count bigint, studios text)
language plpgsql stable security definer set search_path = public as $$
begin
  perform private.assert_admin();
  return query
  select p.id, p.full_name, p.email, p.phone, p.created_at,
         (select max(e.at) from login_events e where e.user_id = p.id),
         (select count(*) from login_events e where e.user_id = p.id),
         (select string_agg(s.name, ', ' order by s.name) from studio_members m join studios s on s.id = m.studio_id where m.user_id = p.id)
  from profiles p
  where not exists (select 1 from platform_admins a where a.user_id = p.id)
    and (coalesce(p_query, '') = '' or (p.full_name || ' ' || coalesce(p.email, '') || ' ' || coalesce(p.phone, '')) ilike '%' || p_query || '%')
  order by 6 desc nulls last, p.created_at desc
  limit 500;
end $$;

create or replace function public.admin_user_detail(p_user_id uuid)
returns json language plpgsql stable security definer set search_path = public as $$
declare r json;
begin
  perform private.assert_admin();
  if not exists (select 1 from profiles where id = p_user_id) then return null; end if;
  select json_build_object(
    'profile', (select row_to_json(p) from profiles p where p.id = p_user_id),
    'logins', coalesce((select json_agg(x order by x.at desc) from (
        select at, user_agent from login_events where user_id = p_user_id order by at desc limit 200) x), '[]'::json),
    'studios', coalesce((select json_agg(json_build_object('name', s.name, 'joined_at', m.joined_at, 'source', m.source) order by m.joined_at)
        from studio_members m join studios s on s.id = m.studio_id where m.user_id = p_user_id), '[]'::json),
    'memberships', coalesce((select json_agg(json_build_object('studio_name', s.name, 'name', m.name, 'credits_total', m.credits_total,
        'credits_used', m.credits_used, 'starts_on', m.starts_on, 'expires_on', m.expires_on, 'amount_paid', m.amount_paid,
        'payment_method', m.payment_method) order by m.starts_on desc)
        from memberships m join studios s on s.id = m.studio_id where m.user_id = p_user_id), '[]'::json),
    'bookings', coalesce((select json_agg(json_build_object('title', c.title, 'studio_name', s.name, 'starts_at', c.starts_at,
        'status', b.status) order by c.starts_at desc)
        from bookings b join classes c on c.id = b.class_id join studios s on s.id = c.studio_id where b.user_id = p_user_id), '[]'::json)
  ) into r;
  return r;
end $$;

create or replace function public.admin_save_studio(
  p_id uuid, p_name text, p_address text, p_phone text, p_instagram text, p_is_verified boolean)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform private.assert_admin();
  if coalesce(trim(p_name), '') = '' then raise exception 'Müəssisənin adını yazın'; end if;
  if p_id is null then
    insert into studios (name, address, phone, instagram, is_verified)
    values (trim(p_name), p_address, p_phone, p_instagram, coalesce(p_is_verified, false)) returning id into v_id;
  else
    update studios set name = trim(p_name), address = p_address, phone = p_phone, instagram = p_instagram,
      is_verified = coalesce(p_is_verified, is_verified) where id = p_id returning id into v_id;
    if v_id is null then raise exception 'Müəssisə tapılmadı'; end if;
  end if;
  return v_id;
end $$;

grant execute on function private.is_platform_admin(), private.assert_admin() to authenticated;
revoke execute on function public.admin_whoami(), public.admin_overview(), public.admin_users(text),
  public.admin_user_detail(uuid), public.admin_save_studio(uuid, text, text, text, text, boolean) from public, anon;
grant execute on function public.admin_whoami(), public.admin_overview(), public.admin_users(text),
  public.admin_user_detail(uuid), public.admin_save_studio(uuid, text, text, text, text, boolean) to authenticated;
