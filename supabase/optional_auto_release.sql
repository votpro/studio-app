-- =====================================================================
--  KÖNÜLLÜ: Təsdiq etməyənlərin yerini avtomatik boşaltmaq
--  1) Dashboard → Database → Extensions → "pg_cron" aktiv edin
--  2) Bu faylı SQL Editor-da işə salın
--  3) Studiya ayarlarında "Təsdiq tələb olunsun" aktiv edin
--  Dərsə confirm_deadline_hours saat qalıb və müştəri hələ "Gəlirəm" deməyibsə,
--  yeri boşaldılır, dərs paketə qaytarılır və gözləmə siyahısı irəliləyir.
-- =====================================================================

create or replace function private.release_unconfirmed()
returns int language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in
    select b.id, b.membership_id, b.class_id
    from public.bookings b
    join public.classes c on c.id = b.class_id
    join public.studios s on s.id = c.studio_id
    where s.require_confirmation
      and b.status = 'booked'
      and not c.is_cancelled
      and c.starts_at > now()
      and c.starts_at <= now() + make_interval(hours => s.confirm_deadline_hours)
    for update of b
  loop
    if r.membership_id is not null then
      update public.memberships set credits_used = greatest(credits_used - 1, 0) where id = r.membership_id;
    end if;
    update public.bookings set status = 'cancelled', cancelled_at = now() where id = r.id;
    perform private.promote_waitlist(r.class_id);
    n := n + 1;
  end loop;
  return n;
end $$;

revoke execute on function private.release_unconfirmed() from public, anon, authenticated;

select cron.schedule('release-unconfirmed', '*/5 * * * *', $$select private.release_unconfirmed()$$);
