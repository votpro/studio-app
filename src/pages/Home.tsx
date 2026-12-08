import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Bell, Cake, CalendarDays, Medal, MessageCircle, PartyPopper, Phone, Plus, Sprout, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import AttendanceCalendar from '../components/AttendanceCalendar'
import { supabase, type BookingStatus, type Membership } from '../supabase'
import { useAuth } from '../auth'
import { dateLong, dateOnly, intlPhone, isBirthdayToday, nextMilestone, STATUS, time, waLink } from '../lib/format'
import ClassActions from '../components/ClassActions'
import Toast from '../components/Toast'

interface Row {
  id: string; status: BookingStatus; promoted_at: string | null
  classes: { id: string; title: string; starts_at: string; duration_min: number; instructor: string | null; room: string | null; is_cancelled: boolean
    studios: { id: string; name: string; cancel_cutoff_hours: number; self_checkin: boolean } }
}
interface Stat { studio_id: string; studio_name: string; attended: number; this_month: number; first_class: string }

const WEEKDAYS = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə']
const MONTHS_GEN = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']

export default function Home() {
  const { session, profile, myStudios, activeStudioId, setActiveStudio } = useAuth()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [mems, setMems] = useState<(Membership & { studios: { name: string } })[]>([])
  const [stats, setStats] = useState<Stat[]>([])
  const [tab, setTab] = useState<'up' | 'past'>('up')
  const [toast, setToast] = useState<string | null>(null)

  const load = useCallback(async () => {
    const uid = session!.user.id
    const [b, m, st] = await Promise.all([
      supabase.from('bookings')
        .select('id, status, promoted_at, classes!inner(id, title, starts_at, duration_min, instructor, room, is_cancelled, studios(id, name, cancel_cutoff_hours, self_checkin))')
        .eq('user_id', uid),
      supabase.from('memberships').select('*, studios(name)').eq('user_id', uid).order('expires_on', { ascending: false }),
      supabase.rpc('my_stats'),
    ])
    setRows(((b.data as unknown as Row[]) ?? []).sort((x, y) => x.classes.starts_at.localeCompare(y.classes.starts_at)))
    setMems((m.data as never) ?? [])
    setStats((st.data as Stat[]) ?? [])
  }, [session])

  useEffect(() => { void load() }, [load])

  const now = Date.now()
  const endMs = (r: Row) => new Date(r.classes.starts_at).getTime() + r.classes.duration_min * 60_000
  const upcoming = (rows ?? []).filter(r => endMs(r) > now && ['booked', 'confirmed', 'waitlist'].includes(r.status))
  const past = (rows ?? []).filter(r => !upcoming.includes(r)).reverse()
  const next = upcoming.find(r => r.status !== 'waitlist' && !r.classes.is_cancelled)
  const rest = upcoming.filter(r => r !== next)
  const needConfirm = upcoming.filter(r => r.status === 'booked' && new Date(r.classes.starts_at).getTime() - now < 24 * 3600_000)
  const today = new Date().toISOString().slice(0, 10)
  const totalAttended = stats.reduce((s, x) => s + x.attended, 0)
  const monthAttended = stats.reduce((s, x) => s + x.this_month, 0)
  const goal = nextMilestone(totalAttended)
  const firstName = profile?.full_name?.split(' ')[0] || 'dost'
  const until = next ? new Date(next.classes.starts_at).getTime() - now : 0
  const untilText = until <= 0 ? 'indi gedir' : until < 3600_000 ? `${Math.max(1, Math.round(until / 60_000))} dəqiqə sonra` : until < 86400_000 ? `${Math.round(until / 3600_000)} saat sonra` : dateLong(next!.classes.starts_at)

  const visitDates = (rows ?? []).filter(r => r.status === 'attended').map(r => r.classes.starts_at)
  const studio = myStudios.find(m => m.studio_id === activeStudioId)?.studios
  const todayText = (d => `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`)(new Date())
  const initials = (profile?.full_name ?? '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '·'

  return (
    <>
      <header className="hello">
        <div><small className="eyebrow">{todayText}</small><h1>Salam, {firstName}</h1></div>
        <Link to="/profile" className="me-avatar" aria-label="Profil">{initials}</Link>
      </header>

      {studio ? (
        <div className="card my-studio">
          <div className="row">
            <div className="avatar">{studio.name.slice(0, 1).toUpperCase()}</div>
            <div className="grow"><small className="muted">Mənim salonum</small><b>{studio.name}</b></div>
          </div>
          {myStudios.length > 1 && (
            <div className="contact">
              {myStudios.map(m => (
                <button key={m.studio_id} className={`chip ${m.studio_id === activeStudioId ? 'chip-on' : ''}`}
                  onClick={() => setActiveStudio(m.studio_id)}>{m.studios.name}</button>
              ))}
            </div>
          )}
          {(
            <div className="quick">
              <Link to="/schedule"><i><CalendarDays size={20} strokeWidth={1.7} /></i>Cədvəl</Link>
              {studio.phone && <a href={`tel:+${intlPhone(studio.phone)}`}><i><Phone size={20} strokeWidth={1.7} /></i>Zəng</a>}
              {studio.phone && <a href={waLink(studio.phone, `Salam! Mən ${profile?.full_name ?? ''}.`)} target="_blank" rel="noreferrer"><i><MessageCircle size={20} strokeWidth={1.7} /></i>WhatsApp</a>}
              <Link to="/join"><i><Plus size={20} strokeWidth={1.7} /></i>Salon</Link>
            </div>
          )}
        </div>
      ) : (
        <Link to="/join" className="card row link-card">
          <div className="grow"><b>Salonunuzu seçin</b><div className="muted">Cədvəli görmək və dərsə yazılmaq üçün</div></div>
          <span className="chev">›</span>
        </Link>
      )}

      {isBirthdayToday(profile?.birth_date) && (
        <div className="card celebrate with-icon"><Cake size={20} strokeWidth={1.7} /><span><b>Ad gününüz mübarək, {firstName}!</b> Bu gün özünüzə bir dərs hədiyyə edin.</span></div>
      )}
      {needConfirm.length > 0 && (
        <div className="note ok with-icon"><Bell size={17} strokeWidth={1.8} /><span>{needConfirm.length} dərs üçün gəlişinizi təsdiq edin, studiya sizi gözləsin.</span></div>
      )}

      {next && (
        <div className="card next-class">
          <small>Növbəti dərsim · {untilText}</small>
          <div className="next-title">{next.classes.title}</div>
          <div className="next-time">{time(next.classes.starts_at)}</div>
          <div>{next.classes.studios.name}{next.classes.instructor && ` · ${next.classes.instructor}`}{next.classes.room && ` · ${next.classes.room}`}</div>
          {next.promoted_at && next.status === 'booked' && <div className="note ok with-icon"><PartyPopper size={17} strokeWidth={1.8} /><span>Gözləmə siyahısından keçdiniz! Gələ bilməsəniz cərimə olmadan ləğv edə bilərsiniz.</span></div>}
          <ClassActions classId={next.classes.id} bookingId={next.id} status={next.status} startsAt={next.classes.starts_at}
            cutoffHours={next.classes.studios.cancel_cutoff_hours} hasSpot cancelled={next.classes.is_cancelled}
            durationMin={next.classes.duration_min} selfCheckin={next.classes.studios.self_checkin}
            promoted={Boolean(next.promoted_at)} onDone={msg => { setToast(msg ?? null); void load() }} />
        </div>
      )}

      {totalAttended > 0 && (
        <div className="card progress">
          <div className="row between">
            <div><b>{totalAttended}</b> dərs keçmisiniz{monthAttended > 0 && <span className="muted"> · bu ay {monthAttended}</span>}</div>
            <span className="medal" aria-hidden="true">{totalAttended >= 50 ? <Trophy size={22} strokeWidth={1.7} /> : totalAttended >= 10 ? <Medal size={22} strokeWidth={1.7} /> : <Sprout size={22} strokeWidth={1.7} />}</span>
          </div>
          <div className="pbar"><i style={{ width: `${Math.min(100, (totalAttended / goal) * 100)}%` }} /></div>
          <small className="muted">Növbəti nailiyyət: {goal}-cü dərs · {goal - totalAttended} dərs qalıb</small>
        </div>
      )}

      <h2>Gəliş təqvimim</h2>
      <AttendanceCalendar dates={visitDates} />
      <small className="muted">Gəldiyiniz günlər burada həmişə qalır, paket bitəndə də silinmir.</small>

      <h2>Paketlərim</h2>
      {mems.length === 0 && <p className="muted">Hələ paketiniz yoxdur. Studiya səhifəsindən "Studiyaya yaz" düyməsi ilə paket və ya sınaq dərsi istəyin.</p>}
      <div className="hscroll">
        {mems.map(m => {
          const expired = m.expires_on < today
          const left = m.credits_total === null ? '∞' : m.credits_total - m.credits_used
          const frozen = m.frozen_until && m.frozen_until >= today
          const low = typeof left === 'number' && left <= 2 && !expired
          return (
            <div key={m.id} className={`card pass ${expired ? 'dim' : ''}`}>
              <small>{m.studios?.name}</small>
              <b>{m.name}</b>
              <div className="credits">{left}<small>dərs qalıb</small></div>
              <small>{expired ? 'Bitib' : frozen ? `Dondurulub: ${dateOnly(m.frozen_until!)}` : `${dateOnly(m.expires_on)} tarixinədək`}</small>
              {low && <small className="warn-text">Paket bitmək üzrədir</small>}
            </div>
          )
        })}
      </div>

      <div className="seg">
        <button className={tab === 'up' ? 'on' : ''} onClick={() => setTab('up')}>Gələcək ({rest.length})</button>
        <button className={tab === 'past' ? 'on' : ''} onClick={() => setTab('past')}>Keçmiş</button>
      </div>

      {rows === null && <div className="spinner" />}
      {tab === 'up' && rows && rest.length === 0 && (
        <p className="muted center-text">{next ? 'Başqa rezervasiya yoxdur.' : 'Gələcək rezervasiya yoxdur.'} <Link to="/schedule" className="inline-icon">Dərs seç <ArrowRight size={14} /></Link></p>
      )}
      <div className="stack">
        {(tab === 'up' ? rest : past).map(r => (
          <div key={r.id} className="card">
            {r.promoted_at && r.status === 'booked' && <div className="note ok with-icon"><PartyPopper size={17} strokeWidth={1.8} /><span>Gözləmə siyahısından keçdiniz!</span></div>}
            <small className="muted">{r.classes.studios.name}</small>
            <div><b>{r.classes.title}</b>{r.classes.instructor && <span className="muted"> · {r.classes.instructor}</span>}</div>
            <div className="muted">{dateLong(r.classes.starts_at)}</div>
            {tab === 'up' ? (
              <ClassActions classId={r.classes.id} bookingId={r.id} status={r.status} startsAt={r.classes.starts_at}
                cutoffHours={r.classes.studios.cancel_cutoff_hours} hasSpot cancelled={r.classes.is_cancelled}
                durationMin={r.classes.duration_min} selfCheckin={r.classes.studios.self_checkin}
                promoted={Boolean(r.promoted_at)} onDone={msg => { setToast(msg ?? null); void load() }} />
            ) : (
              <span className={`badge ${STATUS[r.status].tone}`}>{r.classes.is_cancelled ? 'Dərs ləğv edilib' : STATUS[r.status].label}</span>
            )}
          </div>
        ))}
      </div>
      <Toast text={toast} onClose={() => setToast(null)} />
    </>
  )
}
