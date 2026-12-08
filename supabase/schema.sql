-- =====================================================================
--  Studio Booking — Supabase sxemi
--  Supabase Dashboard → SQL Editor → bu faylın hamısını yapışdırın → Run
-- =====================================================================

create extension if not exists pgcrypto;

-- Daxili köməkçi funksiyalar API-yə açıq olmayan "private" sxemində saxlanılır
create schema if not exists private;

-- ---------------------------------------------------------------------
-- Cədvəllər
-- ---------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '',
  phone       text,
  email       text,
  birth_date  date,
  health_note text,                     -- zədə/sağlamlıq qeydi: yalnız razılıq varsa müəllim görür
  health_consent boolean not null default false,
  privacy_accepted_at timestamptz,
  created_at  timestamptz not null default now()
);

create table public.studios (
  id                     uuid primary key default gen_random_uuid(),
  name                   text not null,
  address                text,
  phone                  text,
  instagram              text,
  timezone               text not null default 'Asia/Baku',
  cancel_cutoff_hours    int  not null default 12 check (cancel_cutoff_hours between 0 and 168),
  require_confirmation   boolean not null default false,
  confirm_deadline_hours int  not null default 2 check (confirm_deadline_hours between 0 and 48),
  is_verified            boolean not null default false,  -- yalnız platforma təsdiq edir
  self_checkin           boolean not null default true,   -- müştəri studiyada "Studiyadayam" basa bilsin
  created_at             timestamptz not null default now()
);

create table public.studio_staff (
  studio_id  uuid not null references public.studios(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  role       text not null check (role in ('owner','admin','instructor')),
  primary key (studio_id, user_id)
);

create table public.classes (
  id            uuid primary key default gen_random_uuid(),
  studio_id     uuid not null references public.studios(id) on delete cascade,
  title         text not null,
  kind          text not null default 'yoga',
  instructor    text,
  room          text,
  description   text,
  level         text not null default 'all' check (level in ('all','beginner','intermediate','advanced')),
  starts_at     timestamptz not null,
  duration_min  int not null default 60 check (duration_min > 0),
  capacity      int not null check (capacity > 0),
  is_cancelled  boolean not null default false,
  created_at    timestamptz not null default now()
);
create index classes_studio_time on public.classes (studio_id, starts_at);

create table public.plans (
  id          uuid primary key default gen_random_uuid(),
  studio_id   uuid not null references public.studios(id) on delete cascade,
  name        text not null,
  credits     int check (credits is null or credits > 0),   -- null = limitsiz
  valid_days  int not null default 30 check (valid_days > 0),
  price       numeric(10,2) not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.memberships (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  studio_id       uuid not null references public.studios(id) on delete cascade,
  plan_id         uuid references public.plans(id) on delete set null,
  name            text not null,
  credits_total   int,                       -- null = limitsiz
  credits_used    int not null default 0 check (credits_used >= 0),
  starts_on       date not null default current_date,
  expires_on      date not null,
  frozen_until    date,
  amount_paid     numeric(10,2) not null default 0,
  payment_method  text not null default 'cash' check (payment_method in ('cash','card','transfer','online','free')),
  created_by      uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now()
);
create index memberships_user_studio on public.memberships (user_id, studio_id);

create type public.booking_status as enum
  ('booked','confirmed','waitlist','cancelled','late_cancel','attended','no_show');

create table public.bookings (
  id             uuid primary key default gen_random_uuid(),
  class_id       uuid not null references public.classes(id) on delete cascade,
  user_id        uuid not null references public.profiles(id) on delete cascade,
  membership_id  uuid references public.memberships(id) on delete set null,
  status         public.booking_status not null,
  created_at     timestamptz not null default now(),
  confirmed_at   timestamptz,
  cancelled_at   timestamptz,
  checked_in_at  timestamptz,
  promoted_at    timestamptz,               -- gözləmə siyahısından keçdiyi an
  unique (class_id, user_id)
);
create index bookings_class_status on public.bookings (class_id, status);
create index bookings_user on public.bookings (user_id);

create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  body        text,
  link        text,
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);
create index notifications_user on public.notifications (user_id, created_at desc);

-- Müştəri hansı studiyanın üzvüdür: özü seçir (self) və ya admin əlavə edir (admin)
create table public.studio_members (
  studio_id  uuid not null references public.studios(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  source     text not null default 'self' check (source in ('self','admin')),
  joined_at  timestamptz not null default now(),
  primary key (studio_id, user_id)
);
create index studio_members_user on public.studio_members (user_id);

create table public.favorite_instructors (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  studio_id   uuid not null references public.studios(id) on delete cascade,
  instructor  text not null,
  primary key (user_id, studio_id, instructor)
);

-- ---------------------------------------------------------------------
-- Yeni istifadəçi → profil
-- ---------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, email, privacy_accepted_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'phone',
    new.email,
    case when (new.raw_user_meta_data->>'privacy_accepted') = 'true' then now() end
  );
  -- Qeydiyyatda seçilən studiya (yalnız təsdiqlənmiş studiyalar)
  if coalesce(new.raw_user_meta_data->>'studio_id', '') ~ '^[0-9a-f-]{36}$' then
    insert into public.studio_members (studio_id, user_id, source)
    select s.id, new.id, 'self' from public.studios s
    where s.id = (new.raw_user_meta_data->>'studio_id')::uuid and s.is_verified
    on conflict do nothing;
  end if;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------
-- Köməkçi funksiyalar
-- ---------------------------------------------------------------------

-- Yer tutan statuslar
create or replace function private.holds_spot(s public.booking_status)
returns boolean language sql immutable as $$
  select s in ('booked','confirmed','attended','no_show')
$$;

create or replace function private.is_staff(p_studio uuid, p_roles text[] default array['owner','admin','instructor'])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.studio_staff
    where studio_id = p_studio and user_id = auth.uid() and role = any(p_roles)
  )
$$;

-- Verilən gün üçün istifadə oluna bilən abunəlik (ən tez bitəni seçilir)
create or replace function private.usable_membership(p_user uuid, p_studio uuid, p_on date)
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.memberships
  where user_id = p_user and studio_id = p_studio
    and starts_on <= p_on and expires_on >= p_on
    and (frozen_until is null or frozen_until < p_on)
    and (credits_total is null or credits_used < credits_total)
  order by (credits_total is null), expires_on
  limit 1
$$;

create or replace function private.class_local_date(p_class public.classes)
returns date language sql stable security definer set search_path = public as $$
  select (p_class.starts_at at time zone s.timezone)::date
  from public.studios s where s.id = p_class.studio_id
$$;

create or replace function private.notify(p_user uuid, p_title text, p_body text, p_link text default null)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, title, body, link) values (p_user, p_title, p_body, p_link)
$$;

-- Boş yer varsa gözləmə siyahısındakıları sıra ilə keçirir
create or replace function private.promote_waitlist(p_class_id uuid)
returns int language plpgsql security definer set search_path = public as $$
declare
  c      public.classes;
  v_free int;
  w      record;
  v_mem  uuid;
  n      int := 0;
begin
  select * into c from public.classes where id = p_class_id;
  if not found or c.is_cancelled or c.starts_at <= now() then return 0; end if;

  select c.capacity - count(*) into v_free
  from public.bookings where class_id = p_class_id and private.holds_spot(status);

  for w in
    select * from public.bookings
    where class_id = p_class_id and status = 'waitlist'
    order by created_at
  loop
    exit when v_free <= 0;
    v_mem := private.usable_membership(w.user_id, c.studio_id, private.class_local_date(c));
    continue when v_mem is null;
    update public.memberships set credits_used = credits_used + 1 where id = v_mem;
    update public.bookings
      set status = 'booked', membership_id = v_mem, promoted_at = now()
      where id = w.id;
    perform private.notify(w.user_id, 'Gözləmə siyahısından keçdiniz',
      c.title || ' · ' || to_char(c.starts_at at time zone 'Asia/Baku', 'DD.MM HH24:MI')
      || '. Gələ bilməsəniz ləğv edin: dərs paketinizə qaytarılacaq.', '/me');
    v_free := v_free - 1;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ---------------------------------------------------------------------
-- Müştəri RPC-ləri
-- ---------------------------------------------------------------------

create or replace function public.book_class(p_class_id uuid)
returns public.booking_status language plpgsql security definer set search_path = public as $$
declare
  v_uid    uuid := auth.uid();
  c        public.classes;
  v_old    public.bookings;
  v_mem    uuid;
  v_taken  int;
  v_status public.booking_status;
begin
  if v_uid is null then raise exception 'Əvvəlcə daxil olun'; end if;

  -- Dərs sətrini kilidləyirik: eyni anda iki nəfər son yeri ala bilməz
  select * into c from public.classes where id = p_class_id for update;
  if not found then raise exception 'Dərs tapılmadı'; end if;
  if c.is_cancelled then raise exception 'Bu dərs ləğv edilib'; end if;
  if c.starts_at <= now() then raise exception 'Dərs artıq başlayıb'; end if;

  select * into v_old from public.bookings where class_id = c.id and user_id = v_uid;
  if found and v_old.status not in ('cancelled','late_cancel') then
    raise exception 'Bu dərsə artıq yazılmısınız';
  end if;

  v_mem := private.usable_membership(v_uid, c.studio_id, private.class_local_date(c));
  if v_mem is null then
    raise exception 'Bu studiyada aktiv paketiniz yoxdur (və ya dərsləriniz bitib)';
  end if;

  select count(*) into v_taken
  from public.bookings where class_id = c.id and private.holds_spot(status);

  if v_taken < c.capacity then
    v_status := 'booked';
    update public.memberships set credits_used = credits_used + 1 where id = v_mem;
  else
    v_status := 'waitlist';
    v_mem := null;
  end if;

  insert into public.bookings (class_id, user_id, membership_id, status)
  values (c.id, v_uid, v_mem, v_status)
  on conflict (class_id, user_id) do update
    set membership_id = excluded.membership_id,
        status        = excluded.status,
        created_at    = now(),
        confirmed_at  = null,
        cancelled_at  = null,
        checked_in_at = null,
        promoted_at   = null;

  return v_status;
end $$;

create or replace function public.confirm_booking(p_booking_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; c public.classes;
begin
  select * into b from public.bookings where id = p_booking_id;
  if not found or b.user_id <> auth.uid() then raise exception 'Rezervasiya tapılmadı'; end if;
  if b.status <> 'booked' then raise exception 'Bu rezervasiya təsdiq edilə bilməz'; end if;
  select * into c from public.classes where id = b.class_id;
  if c.starts_at <= now() then raise exception 'Dərs artıq başlayıb'; end if;
  update public.bookings set status = 'confirmed', confirmed_at = now() where id = b.id;
end $$;

create or replace function public.cancel_booking(p_booking_id uuid)
returns public.booking_status language plpgsql security definer set search_path = public as $$
declare
  b        public.bookings;
  c        public.classes;
  s        public.studios;
  v_staff  boolean;
  v_new    public.booking_status;
begin
  select * into b from public.bookings where id = p_booking_id;
  if not found then raise exception 'Rezervasiya tapılmadı'; end if;
  select * into c from public.classes where id = b.class_id for update;
  select * into s from public.studios where id = c.studio_id;

  v_staff := private.is_staff(c.studio_id, array['owner','admin']);
  if b.user_id <> auth.uid() and not v_staff then raise exception 'İcazə yoxdur'; end if;
  if b.status not in ('booked','confirmed','waitlist') then
    raise exception 'Bu rezervasiya ləğv edilə bilməz';
  end if;
  if c.starts_at <= now() then raise exception 'Dərs artıq başlayıb'; end if;

  if b.status = 'waitlist' then
    v_new := 'cancelled';
  elsif (v_staff and b.user_id <> auth.uid())
        or b.promoted_at is not null   -- gözləmə siyahısından avtomatik keçənə cəza yoxdur
        or now() <= c.starts_at - make_interval(hours => s.cancel_cutoff_hours) then
    v_new := 'cancelled';  -- vaxtında: dərs paketə qaytarılır
    if b.membership_id is not null then
      update public.memberships set credits_used = greatest(credits_used - 1, 0)
      where id = b.membership_id;
    end if;
  else
    v_new := 'late_cancel'; -- gec ləğv: dərs qaytarılmır
  end if;

  update public.bookings set status = v_new, cancelled_at = now() where id = b.id;

  if b.status in ('booked','confirmed') then
    perform private.promote_waitlist(c.id);
  end if;
  return v_new;
end $$;

-- Cədvəl: boş yer sayı + mənim statusum (anon da görə bilər)
create or replace function public.get_schedule(p_studio_id uuid, p_from timestamptz, p_to timestamptz)
returns table (
  id uuid, title text, kind text, instructor text, room text, description text, level text,
  starts_at timestamptz, duration_min int, capacity int, is_cancelled boolean,
  taken int, waitlist int, my_status public.booking_status, my_booking_id uuid
) language sql stable security definer set search_path = public as $$
  select c.id, c.title, c.kind, c.instructor, c.room, c.description, c.level, c.starts_at, c.duration_min,
         c.capacity, c.is_cancelled,
         (select count(*)::int from public.bookings b where b.class_id = c.id and private.holds_spot(b.status)),
         (select count(*)::int from public.bookings b where b.class_id = c.id and b.status = 'waitlist'),
         mb.status, mb.id
  from public.classes c
  left join public.bookings mb on mb.class_id = c.id and mb.user_id = auth.uid()
  where c.studio_id = p_studio_id and c.starts_at >= p_from and c.starts_at < p_to
  order by c.starts_at
$$;

-- ---------------------------------------------------------------------
-- Studiya (admin) RPC-ləri
-- ---------------------------------------------------------------------

create or replace function public.create_studio(p_name text, p_address text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'Əvvəlcə daxil olun'; end if;
  insert into public.studios (name, address) values (p_name, p_address) returning id into v_id;
  insert into public.studio_staff (studio_id, user_id, role) values (v_id, auth.uid(), 'owner');
  return v_id;
end $$;

create or replace function public.add_staff(p_studio_id uuid, p_email text, p_role text)
returns void language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  if not private.is_staff(p_studio_id, array['owner']) then raise exception 'Yalnız sahib işçi əlavə edə bilər'; end if;
  if p_role not in ('admin','instructor') then raise exception 'Yanlış rol'; end if;
  select id into v_user from public.profiles where lower(email) = lower(trim(p_email));
  if v_user is null then raise exception 'Bu e-poçtla istifadəçi tapılmadı (əvvəlcə qeydiyyatdan keçməlidir)'; end if;
  insert into public.studio_staff (studio_id, user_id, role) values (p_studio_id, v_user, p_role)
  on conflict (studio_id, user_id) do update set role = excluded.role;
end $$;

create or replace function public.get_class_roster(p_class_id uuid)
returns table (
  booking_id uuid, user_id uuid, full_name text, phone text, email text,
  status public.booking_status, created_at timestamptz, confirmed_at timestamptz,
  checked_in_at timestamptz, membership_name text, credits_left int,
  attended_count int, birth_date date, health_note text, promoted_at timestamptz
) language plpgsql stable security definer set search_path = public as $$
declare v_studio uuid;
begin
  select c.studio_id into v_studio from public.classes c where c.id = p_class_id;
  if v_studio is null or not private.is_staff(v_studio) then
    raise exception 'İcazə yoxdur';
  end if;
  return query
    select b.id, p.id, p.full_name, p.phone, p.email, b.status, b.created_at,
           b.confirmed_at, b.checked_in_at, m.name,
           case when m.credits_total is null then null else m.credits_total - m.credits_used end,
           (select count(*)::int from public.bookings b2 join public.classes c2 on c2.id = b2.class_id
             where b2.user_id = p.id and c2.studio_id = v_studio and b2.status = 'attended'),
           p.birth_date,
           case when p.health_consent then p.health_note end,
           b.promoted_at
    from public.bookings b
    join public.profiles p on p.id = b.user_id
    left join public.memberships m on m.id = b.membership_id
    where b.class_id = p_class_id
    order by case when private.holds_spot(b.status) then 0 when b.status = 'waitlist' then 1 else 2 end,
             b.created_at;
end $$;

-- Gəldi (true) / gəlmədi (false)
create or replace function public.mark_attendance(p_booking_id uuid, p_attended boolean)
returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; c public.classes;
begin
  select * into b from public.bookings where id = p_booking_id;
  if not found then raise exception 'Rezervasiya tapılmadı'; end if;
  select * into c from public.classes where id = b.class_id;
  if not private.is_staff(c.studio_id) then raise exception 'İcazə yoxdur'; end if;
  if not private.holds_spot(b.status) then raise exception 'Bu şəxs dərsdə yer tutmur'; end if;
  update public.bookings
    set status = case when p_attended then 'attended'::public.booking_status else 'no_show'::public.booking_status end,
        checked_in_at = case when p_attended then now() else null end
    where id = b.id;
end $$;

-- Öz müştəriləri arasında hissəvi axtarış; platformanın digər istifadəçiləri yalnız
-- TAM telefon nömrəsi və ya TAM e-poçt ilə tapılır (adminin onsuz da bildiyi məlumat)
create or replace function public.find_clients(p_studio_id uuid, p_query text)
returns table (id uuid, full_name text, phone text, email text)
language plpgsql stable security definer set search_path = public as $$
declare q text := trim(p_query); qd text := regexp_replace(trim(p_query), '\D', '', 'g');
begin
  if not private.is_staff(p_studio_id, array['owner','admin']) then raise exception 'İcazə yoxdur'; end if;
  if length(q) < 3 then return; end if;
  return query
    select p.id, p.full_name, p.phone, p.email from public.profiles p
    where (
        exists (select 1 from public.studio_members sm where sm.user_id = p.id and sm.studio_id = p_studio_id)
        or exists (select 1 from public.memberships m where m.user_id = p.id and m.studio_id = p_studio_id)
        or exists (select 1 from public.bookings b join public.classes c on c.id = b.class_id
                   where b.user_id = p.id and c.studio_id = p_studio_id)
      ) and (p.email ilike '%' || q || '%' or p.phone ilike '%' || q || '%' or p.full_name ilike '%' || q || '%')
    union
    select p.id, p.full_name, p.phone, p.email from public.profiles p
    where lower(p.email) = lower(q)
       or (length(qd) >= 9 and right(regexp_replace(coalesce(p.phone, ''), '\D', '', 'g'), 9) = right(qd, 9))
    order by 2 limit 20;
end $$;

create or replace function public.assign_membership(
  p_studio_id uuid, p_user_id uuid, p_plan_id uuid,
  p_starts_on date default current_date, p_amount numeric default null, p_method text default 'cash'
) returns uuid language plpgsql security definer set search_path = public as $$
declare pl public.plans; v_id uuid;
begin
  if not private.is_staff(p_studio_id, array['owner','admin']) then raise exception 'İcazə yoxdur'; end if;
  select * into pl from public.plans where id = p_plan_id and studio_id = p_studio_id;
  if not found then raise exception 'Paket tapılmadı'; end if;
  insert into public.memberships
    (user_id, studio_id, plan_id, name, credits_total, starts_on, expires_on, amount_paid, payment_method, created_by)
  values
    (p_user_id, p_studio_id, pl.id, pl.name, pl.credits, p_starts_on,
     p_starts_on + pl.valid_days - 1, coalesce(p_amount, pl.price), p_method, auth.uid())
  returning id into v_id;
  insert into public.studio_members (studio_id, user_id, source) values (p_studio_id, p_user_id, 'admin')
  on conflict do nothing;
  perform private.notify(p_user_id, 'Yeni paket: ' || pl.name,
    (select name from public.studios where id = p_studio_id) || ' · ' ||
    coalesce(pl.credits::text || ' dərs', 'limitsiz') || ', ' || to_char(p_starts_on + pl.valid_days - 1, 'DD.MM.YYYY') || ' tarixinədək', '/me');
  return v_id;
end $$;

-- Dondurma: bu gündən p_until-ə qədər; bitmə tarixi o qədər gün uzanır
create or replace function public.freeze_membership(p_membership_id uuid, p_until date)
returns void language plpgsql security definer set search_path = public as $$
declare m public.memberships; v_days int;
begin
  select * into m from public.memberships where id = p_membership_id;
  if not found or not private.is_staff(m.studio_id, array['owner','admin']) then raise exception 'İcazə yoxdur'; end if;
  if m.frozen_until is not null and m.frozen_until >= current_date then raise exception 'Artıq dondurulub'; end if;
  if p_until < current_date then raise exception 'Tarix keçmişdədir'; end if;
  v_days := p_until - current_date + 1;
  update public.memberships set frozen_until = p_until, expires_on = expires_on + v_days where id = m.id;
end $$;

-- Sadə hesabat (son N gün)
create or replace function public.studio_stats(p_studio_id uuid, p_days int default 30)
returns table (classes_count int, avg_fill_pct numeric, attended int, no_shows int, late_cancels int, revenue numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not private.is_staff(p_studio_id, array['owner','admin']) then raise exception 'İcazə yoxdur'; end if;
  return query
  with cl as (
    select c.id, c.capacity,
      (select count(*) from public.bookings b where b.class_id = c.id and private.holds_spot(b.status)) as taken
    from public.classes c
    where c.studio_id = p_studio_id and not c.is_cancelled
      and c.starts_at >= now() - make_interval(days => p_days) and c.starts_at < now()
  ), bk as (
    select b.status from public.bookings b join cl on cl.id = b.class_id
  )
  select
    (select count(*)::int from cl),
    (select round(avg(taken::numeric * 100 / capacity), 1) from cl),
    (select count(*)::int from bk where status = 'attended'),
    (select count(*)::int from bk where status = 'no_show'),
    (select count(*)::int from bk where status = 'late_cancel'),
    (select coalesce(sum(amount_paid), 0) from public.memberships m
       where m.studio_id = p_studio_id and m.created_at >= now() - make_interval(days => p_days));
end $$;

-- ---------------------------------------------------------------------
-- Üzvlük: studiyaya qoşulmaq, admin tərəfindən əlavə/çıxarma, üzvlər siyahısı
-- ---------------------------------------------------------------------
create or replace function public.join_studio(p_studio_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Əvvəlcə daxil olun'; end if;
  if not exists (select 1 from public.studios where id = p_studio_id and is_verified) then
    raise exception 'Studiya tapılmadı';
  end if;
  insert into public.studio_members (studio_id, user_id, source) values (p_studio_id, auth.uid(), 'self')
  on conflict do nothing;
end $$;

create or replace function public.leave_studio(p_studio_id uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.studio_members where studio_id = p_studio_id and user_id = auth.uid()
$$;

create or replace function public.add_member(p_studio_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not private.is_staff(p_studio_id, array['owner','admin']) then raise exception 'İcazə yoxdur'; end if;
  insert into public.studio_members (studio_id, user_id, source) values (p_studio_id, p_user_id, 'admin')
  on conflict do nothing;
  if found then
    perform private.notify(p_user_id, 'Studiyaya əlavə olundunuz',
      (select name from public.studios where id = p_studio_id) || ' sizi üzv kimi əlavə etdi. Cədvələ baxıb dərsə yazıla bilərsiniz.', '/schedule');
  end if;
end $$;

-- Üzvü siyahıdan çıxarmaq: gəliş tarixçəsi və paketlər SİLİNMİR
create or replace function public.remove_member(p_studio_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not private.is_staff(p_studio_id, array['owner','admin']) then raise exception 'İcazə yoxdur'; end if;
  delete from public.studio_members where studio_id = p_studio_id and user_id = p_user_id;
end $$;

create or replace function public.get_members(p_studio_id uuid)
returns table (
  user_id uuid, full_name text, phone text, email text, source text, joined_at timestamptz,
  credits_left int, has_active boolean, expires_on date, attended int, last_visit timestamptz
) language plpgsql stable security definer set search_path = public as $$
begin
  if not private.is_staff(p_studio_id, array['owner','admin']) then raise exception 'İcazə yoxdur'; end if;
  return query
  select p.id, p.full_name, p.phone, p.email, sm.source, sm.joined_at,
    am.left_, am.id is not null, am.expires_on,
    (select count(*)::int from public.bookings b join public.classes c on c.id = b.class_id
      where b.user_id = p.id and c.studio_id = p_studio_id and b.status = 'attended'),
    (select max(c.starts_at) from public.bookings b join public.classes c on c.id = b.class_id
      where b.user_id = p.id and c.studio_id = p_studio_id and b.status = 'attended')
  from public.studio_members sm
  join public.profiles p on p.id = sm.user_id
  left join lateral (
    select m.id, m.expires_on,
      case when m.credits_total is null then null else m.credits_total - m.credits_used end as left_
    from public.memberships m
    where m.user_id = p.id and m.studio_id = p_studio_id and m.expires_on >= current_date
      and (m.credits_total is null or m.credits_used < m.credits_total)
    order by m.expires_on limit 1
  ) am on true
  where sm.studio_id = p_studio_id
  order by sm.joined_at desc;
end $$;

-- Müştəri studiyada özü qeyd olunur: dərsdən 30 dəq əvvəl dərs bitənədək
create or replace function public.self_check_in(p_booking_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; c public.classes; s public.studios;
begin
  select * into b from public.bookings where id = p_booking_id and user_id = auth.uid();
  if not found then raise exception 'Rezervasiya tapılmadı'; end if;
  select * into c from public.classes where id = b.class_id;
  select * into s from public.studios where id = c.studio_id;
  if not s.self_checkin then raise exception 'Bu studiyada qeydiyyatı resepsiya aparır'; end if;
  if b.status not in ('booked','confirmed') then raise exception 'Bu dərs üçün qeyd olunmaq mümkün deyil'; end if;
  if now() < c.starts_at - interval '30 minutes' or now() > c.starts_at + make_interval(mins => c.duration_min) then
    raise exception 'Qeyd olunmaq dərsdən 30 dəqiqə əvvəl açılır və dərs bitənə qədər davam edir';
  end if;
  update public.bookings set status = 'attended', checked_in_at = now() where id = b.id;
end $$;

-- Komanda siyahısı və işçini çıxarmaq
create or replace function public.get_staff(p_studio_id uuid)
returns table (user_id uuid, full_name text, email text, role text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not private.is_staff(p_studio_id, array['owner','admin']) then raise exception 'İcazə yoxdur'; end if;
  return query select s.user_id, p.full_name, p.email, s.role
    from public.studio_staff s join public.profiles p on p.id = s.user_id
    where s.studio_id = p_studio_id order by s.role, p.full_name;
end $$;

create or replace function public.remove_staff(p_studio_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not private.is_staff(p_studio_id, array['owner']) then raise exception 'Yalnız sahib işçini çıxara bilər'; end if;
  delete from public.studio_staff where studio_id = p_studio_id and user_id = p_user_id and role <> 'owner';
  if not found then raise exception 'Sahibi çıxarmaq olmaz'; end if;
end $$;

-- Müştərinin nailiyyətləri (hər studiya üzrə)
create or replace function public.my_stats()
returns table (studio_id uuid, studio_name text, attended int, this_month int, first_class date)
language sql stable security definer set search_path = public as $$
  select c.studio_id, s.name,
         count(*)::int,
         count(*) filter (where date_trunc('month', c.starts_at) = date_trunc('month', now()))::int,
         min(c.starts_at)::date
  from public.bookings b
  join public.classes c on c.id = b.class_id
  join public.studios s on s.id = c.studio_id
  where b.user_id = auth.uid() and b.status = 'attended'
  group by c.studio_id, s.name
$$;

-- Yalnız platforma (SQL Editor) studiyanı təsdiq edə bilər
create or replace function private.protect_verified()
returns trigger language plpgsql as $$
begin
  if new.is_verified is distinct from old.is_verified and current_user in ('authenticated','anon') then
    raise exception 'Studiyanı yalnız platforma təsdiq edə bilər';
  end if;
  return new;
end $$;
create trigger studios_protect_verified before update on public.studios
  for each row execute function private.protect_verified();

-- ---------------------------------------------------------------------
-- Trigger-lər: dərs ləğvi və tutum artımı
-- ---------------------------------------------------------------------
create or replace function private.on_class_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.is_cancelled and not old.is_cancelled then
    perform private.notify(b.user_id, 'Dərs ləğv edildi',
      new.title || ' · ' || to_char(new.starts_at at time zone 'Asia/Baku', 'DD.MM HH24:MI') || '. Dərsiniz paketinizə qaytarıldı.', '/me')
    from public.bookings b where b.class_id = new.id and b.status in ('booked','confirmed','waitlist');
    update public.memberships m set credits_used = greatest(m.credits_used - 1, 0)
    from public.bookings b
    where b.class_id = new.id and b.membership_id = m.id and b.status in ('booked','confirmed');
    update public.bookings set status = 'cancelled', cancelled_at = now()
    where class_id = new.id and status in ('booked','confirmed','waitlist');
  elsif new.capacity > old.capacity and not new.is_cancelled then
    perform private.promote_waitlist(new.id);
  end if;
  return new;
end $$;

create trigger classes_after_update
  after update of is_cancelled, capacity on public.classes
  for each row execute function private.on_class_update();

-- Tutumu yazılanlardan aşağı salmağa icazə vermə
create or replace function private.check_capacity()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_taken int;
begin
  if new.capacity < old.capacity then
    select count(*) into v_taken from public.bookings
    where class_id = new.id and private.holds_spot(status);
    if new.capacity < v_taken then
      raise exception 'Tutum yazılanların sayından (%) az ola bilməz', v_taken;
    end if;
  end if;
  return new;
end $$;

create trigger classes_before_update
  before update of capacity on public.classes
  for each row execute function private.check_capacity();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles     enable row level security;
alter table public.studios      enable row level security;
alter table public.studio_staff enable row level security;
alter table public.classes      enable row level security;
alter table public.plans        enable row level security;
alter table public.memberships  enable row level security;
alter table public.bookings     enable row level security;
alter table public.notifications enable row level security;
alter table public.favorite_instructors enable row level security;
alter table public.studio_members enable row level security;
create policy "members read" on public.studio_members for select
  using (user_id = auth.uid() or private.is_staff(studio_id));

create policy "own notifications read" on public.notifications for select using (user_id = auth.uid());
create policy "own notifications mark read" on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own favorites" on public.favorite_instructors for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- profiles
create policy "own profile read"   on public.profiles for select using (id = auth.uid());
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "staff read clients" on public.profiles for select using (
  exists (select 1 from public.studio_members sm where sm.user_id = profiles.id and private.is_staff(sm.studio_id))
  or exists (select 1 from public.memberships m where m.user_id = profiles.id and private.is_staff(m.studio_id))
  or exists (select 1 from public.bookings b join public.classes c on c.id = b.class_id
             where b.user_id = profiles.id and private.is_staff(c.studio_id))
);

-- studios: hamı görür, sahib/admin dəyişir
create policy "studios public read" on public.studios for select using (true);
create policy "studios admin update" on public.studios for update
  using (private.is_staff(id, array['owner','admin'])) with check (private.is_staff(id, array['owner','admin']));

-- studio_staff
create policy "staff read" on public.studio_staff for select
  using (user_id = auth.uid() or private.is_staff(studio_id));
create policy "owner removes staff" on public.studio_staff for delete
  using (private.is_staff(studio_id, array['owner']) and role <> 'owner');

-- classes: hamı görür, admin idarə edir
create policy "classes public read" on public.classes for select using (true);
create policy "classes admin insert" on public.classes for insert
  with check (private.is_staff(studio_id, array['owner','admin']));
create policy "classes admin update" on public.classes for update
  using (private.is_staff(studio_id, array['owner','admin']))
  with check (private.is_staff(studio_id, array['owner','admin']));
create policy "classes admin delete" on public.classes for delete
  using (private.is_staff(studio_id, array['owner','admin'])
         and not exists (select 1 from public.bookings b where b.class_id = classes.id));

-- plans
create policy "plans public read" on public.plans for select using (true);
create policy "plans admin insert" on public.plans for insert
  with check (private.is_staff(studio_id, array['owner','admin']));
create policy "plans admin update" on public.plans for update
  using (private.is_staff(studio_id, array['owner','admin']))
  with check (private.is_staff(studio_id, array['owner','admin']));

-- memberships: yalnız oxumaq (yazmaq RPC ilə)
create policy "memberships read" on public.memberships for select
  using (user_id = auth.uid() or private.is_staff(studio_id));

-- bookings: yalnız oxumaq (yazmaq RPC ilə)
create policy "bookings read" on public.bookings for select
  using (user_id = auth.uid()
         or exists (select 1 from public.classes c where c.id = class_id and private.is_staff(c.studio_id)));

-- ---------------------------------------------------------------------
-- İcazələr
-- ---------------------------------------------------------------------
grant usage on schema private to authenticated, anon;
grant execute on all functions in schema private to authenticated, anon;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.get_schedule(uuid, timestamptz, timestamptz) to anon, authenticated;
grant execute on function
  public.book_class(uuid), public.confirm_booking(uuid), public.cancel_booking(uuid),
  public.create_studio(text, text), public.add_staff(uuid, text, text),
  public.get_class_roster(uuid), public.mark_attendance(uuid, boolean),
  public.find_clients(uuid, text),
  public.assign_membership(uuid, uuid, uuid, date, numeric, text),
  public.freeze_membership(uuid, date), public.studio_stats(uuid, int),
  public.get_staff(uuid), public.remove_staff(uuid, uuid), public.my_stats(),
  public.join_studio(uuid), public.leave_studio(uuid), public.add_member(uuid, uuid),
  public.remove_member(uuid, uuid), public.get_members(uuid), public.self_check_in(uuid)
to authenticated;
