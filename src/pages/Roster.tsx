import { ask, notify } from '../components/Dialog'
import { Award, Cake, Check, HeartPulse, Phone, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase, errText, type BookingStatus } from '../supabase'
import { useAuth } from '../auth'
import { birthdaySoon, dateLong, isBirthdayToday, MILESTONES, STATUS, waLink, intlPhone } from '../lib/format'

interface R {
  booking_id: string; user_id: string; full_name: string; phone: string | null; email: string | null
  status: BookingStatus; created_at: string; confirmed_at: string | null; checked_in_at: string | null
  membership_name: string | null; credits_left: number | null
  attended_count: number; birth_date: string | null; health_note: string | null; promoted_at: string | null
}
interface Cls { id: string; title: string; starts_at: string; capacity: number; instructor: string | null; studios: { name: string } }


export default function Roster() {
  const { studioId, classId } = useParams() as { studioId: string; classId: string }
  const { staff } = useAuth()
  const isAdmin = ['owner', 'admin'].includes(staff.find(s => s.studio_id === studioId)?.role ?? '')
  const [cls, setCls] = useState<Cls | null>(null)
  const [rows, setRows] = useState<R[] | null>(null)

  const load = useCallback(async () => {
    const [c, r] = await Promise.all([
      supabase.from('classes').select('id, title, starts_at, capacity, instructor, studios(name)').eq('id', classId).single(),
      supabase.rpc('get_class_roster', { p_class_id: classId }),
    ])
    setCls(c.data as unknown as Cls)
    if (r.error) notify(errText(r.error))
    setRows((r.data as R[]) ?? [])
  }, [classId])
  useEffect(() => { void load() }, [load])

  async function mark(id: string, attended: boolean) {
    const { error } = await supabase.rpc('mark_attendance', { p_booking_id: id, p_attended: attended })
    if (error) notify(errText(error)); else void load()
  }
  async function cancelFor(r: R) {
    if (!(await ask(`${r.full_name} üçün rezervasiyanı ləğv edək? Dərs paketinə qaytarılacaq.`))) return
    const { error } = await supabase.rpc('cancel_booking', { p_booking_id: r.booking_id })
    if (error) notify(errText(error)); else void load()
  }

  if (!cls || !rows) return <div className="spinner" />
  const inClass = rows.filter(r => ['booked', 'confirmed', 'attended', 'no_show'].includes(r.status))
  const waiting = rows.filter(r => r.status === 'waitlist')
  const other = rows.filter(r => !inClass.includes(r) && !waiting.includes(r))
  const started = new Date(cls.starts_at) <= new Date(Date.now() + 60 * 60_000) // dərsdən 1 saat əvvəl check-in açılır
  const count = (s: BookingStatus) => inClass.filter(r => r.status === s).length
  const reminder = (r: R) => (
    `Salam ${r.full_name.split(' ')[0]}! ${cls.studios.name}: "${cls.title}" dərsi ${dateLong(cls.starts_at)}. Gəlişinizi tətbiqdə "Gəlirəm" ilə təsdiq edin 🙏`)

  return (
    <>
      <Link to={`/admin/${studioId}`} className="back">‹ Dərslər</Link>
      <h1>{cls.title}</h1>
      <p className="muted">{dateLong(cls.starts_at)}{cls.instructor && ` · ${cls.instructor}`}</p>

      <div className="stats four">
        <div className="card"><b>{inClass.length}/{cls.capacity}</b><small>yazılıb</small></div>
        <div className="card"><b>{count('confirmed')}</b><small>təsdiq edib</small></div>
        <div className="card"><b>{count('booked')}</b><small>təsdiq gözləyir</small></div>
        <div className="card"><b>{count('attended')}</b><small>gəldi</small></div>
      </div>

      <h2>Dərsdə ({inClass.length})</h2>
      {inClass.length === 0 && <p className="muted">Hələ heç kim yazılmayıb.</p>}
      <div className="stack">
        {inClass.map(r => (
          <div key={r.booking_id} className="card roster">
            <div className="row between">
              <div>
                <b>{r.full_name || r.email}</b>
                <div className="muted">{r.membership_name}{r.credits_left !== null && ` · ${r.credits_left} dərs qalıb`}</div>
                <div className="tags">
                  {r.attended_count === 0 && <span className="tag vip"><Sparkles size={12} /> İlk dərsi</span>}
                  {MILESTONES.includes(r.attended_count + 1) && r.attended_count > 0 && <span className="tag vip"><Award size={12} /> {r.attended_count + 1}-ci dərsi</span>}
                  {isBirthdayToday(r.birth_date) ? <span className="tag vip"><Cake size={12} /> Bu gün ad günüdür</span>
                    : birthdaySoon(r.birth_date) && <span className="tag vip"><Cake size={12} /> Bu həftə ad günüdür</span>}
                  {r.credits_left !== null && r.credits_left <= 1 && <span className="tag">Paket bitir</span>}
                  {r.promoted_at && <span className="tag">Gözləmədən keçib</span>}
                </div>
                {r.health_note && <div className="health with-icon"><HeartPulse size={15} strokeWidth={1.8} /><span>{r.health_note}</span></div>}
              </div>
              <span className={`badge ${STATUS[r.status].tone}`}>{r.status === 'booked' ? 'Təsdiq gözləyir' : STATUS[r.status].label}</span>
            </div>
            <div className="row wrap">
              {r.phone && <a className="btn ghost sm" href={`tel:+${intlPhone(r.phone)}`} title={`+${intlPhone(r.phone)}`} aria-label="Zəng et"><Phone size={15} /></a>}
              {r.phone && r.status === 'booked' &&
                <a className="btn ghost sm" target="_blank" rel="noreferrer" href={waLink(r.phone, reminder(r))}>WhatsApp xatırlat</a>}
              {started ? (
                <>
                  <button className={`btn sm ${r.status === 'attended' ? 'primary' : 'ghost'}`} onClick={() => mark(r.booking_id, true)}><Check size={14} strokeWidth={2.2} /> Gəldi</button>
                  <button className={`btn sm ${r.status === 'no_show' ? 'danger' : 'ghost'}`} onClick={() => mark(r.booking_id, false)}><X size={14} strokeWidth={2.2} /> Gəlmədi</button>
                </>
              ) : isAdmin && <button className="btn link sm" onClick={() => cancelFor(r)}>Ləğv et</button>}
            </div>
          </div>
        ))}
      </div>

      {waiting.length > 0 && (
        <>
          <h2>Gözləmə siyahısı ({waiting.length})</h2>
          <ol className="card list">{waiting.map(r => <li key={r.booking_id}>{r.full_name} <span className="muted">{r.phone}</span></li>)}</ol>
        </>
      )}
      {other.length > 0 && (
        <>
          <h2>Ləğv edənlər</h2>
          <ul className="card list">{other.map(r => <li key={r.booking_id}>{r.full_name} — <span className="muted">{STATUS[r.status].label}</span></li>)}</ul>
        </>
      )}
    </>
  )
}
