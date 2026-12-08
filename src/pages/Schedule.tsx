import { useCallback, useEffect, useState } from 'react'
import { Info, Instagram, MapPin, MessageCircle, Phone, Star } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { supabase, errText, type Membership, type ScheduleRow, type Studio } from '../supabase'
import { useAuth } from '../auth'
import { addDays, dateOnly, KINDS, LEVELS, startOfDay, time, waLink, intlPhone } from '../lib/format'
import DayStrip from '../components/DayStrip'
import ClassActions from '../components/ClassActions'
import Toast from '../components/Toast'
import { notify } from '../components/Dialog'

/** /schedule: "mənim salonum"un cədvəli; /s/:id: istənilən salon */
export default function ScheduleRoute() {
  const { studioId } = useParams()
  const { activeStudioId } = useAuth()
  const id = studioId ?? activeStudioId
  if (!id) return <Navigate to="/join" replace />
  return <Schedule key={id} studioId={id} />
}

function Schedule({ studioId }: { studioId: string }) {
  const { session, profile, myStudios, activeStudioId, setActiveStudio, refresh } = useAuth()
  const isMember = myStudios.some(m => m.studio_id === studioId)
  const [studio, setStudio] = useState<Studio | null>(null)
  const [day, setDay] = useState(startOfDay(new Date()))
  const [rows, setRows] = useState<ScheduleRow[] | null>(null)
  const [mems, setMems] = useState<Membership[]>([])
  const [favs, setFavs] = useState<string[]>([])
  const [onlyFav, setOnlyFav] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const load = useCallback(async () => {
    const uid = session!.user.id
    const [s, sch, m, f] = await Promise.all([
      supabase.from('studios').select('*').eq('id', studioId).single(),
      supabase.rpc('get_schedule', { p_studio_id: studioId, p_from: day.toISOString(), p_to: addDays(day, 1).toISOString() }),
      supabase.from('memberships').select('*').eq('studio_id', studioId).eq('user_id', uid)
        .gte('expires_on', new Date().toISOString().slice(0, 10)).order('expires_on'),
      supabase.from('favorite_instructors').select('instructor').eq('studio_id', studioId).eq('user_id', uid),
    ])
    setStudio(s.data as Studio)
    setRows((sch.data as ScheduleRow[]) ?? [])
    setMems((m.data as Membership[]) ?? [])
    setFavs(((f.data as { instructor: string }[]) ?? []).map(x => x.instructor))
  }, [studioId, day, session])

  useEffect(() => { setRows(null); void load() }, [load])
  useEffect(() => { const t = setInterval(() => void load(), 30_000); return () => clearInterval(t) }, [load])

  async function toggleFav(instructor: string) {
    const uid = session!.user.id
    if (favs.includes(instructor)) {
      setFavs(favs.filter(x => x !== instructor))
      await supabase.from('favorite_instructors').delete().eq('user_id', uid).eq('studio_id', studioId).eq('instructor', instructor)
    } else {
      setFavs([...favs, instructor])
      await supabase.from('favorite_instructors').insert({ user_id: uid, studio_id: studioId, instructor })
      setToast(`${instructor} sevimli müəllimlərinizə əlavə olundu`)
    }
  }

  if (!studio) return <div className="spinner" />
  const today = new Date().toISOString().slice(0, 10)
  const active = mems.find(m => (m.credits_total === null || m.credits_used < m.credits_total) && !(m.frozen_until && m.frozen_until >= today))
  const visible = (rows ?? []).filter(r => !onlyFav || (r.instructor && favs.includes(r.instructor)))
  const firstName = profile?.full_name?.split(' ')[0] ?? ''
  const askText = `Salam! Mən ${profile?.full_name ?? ''}. Tətbiqdən yazıram: paket almaq / sınaq dərsinə gəlmək istəyirəm.`

  return (
    <>
      {myStudios.length > 1 && isMember ? (
        <div className="contact">
          {myStudios.map(m => (
            <Link key={m.studio_id} to="/schedule" onClick={() => setActiveStudio(m.studio_id)}
              className={`chip ${m.studio_id === activeStudioId ? 'chip-on' : ''}`}>{m.studios.name}</Link>
          ))}
        </div>
      ) : !isMember && <Link to="/studios" className="back">‹ Salonlar</Link>}
      <div className="studio-head">
        <div className="avatar lg">{studio.name.slice(0, 1).toUpperCase()}</div>
        <div className="grow">
          <h1>{studio.name}</h1>
          {studio.address && <p className="muted">{studio.address}</p>}
        </div>
      </div>
      <div className="contact">
        {studio.phone && <a className="chip" href={`tel:+${intlPhone(studio.phone)}`}><Phone size={15} strokeWidth={1.8} /> Zəng</a>}
        {studio.phone && <a className="chip" href={waLink(studio.phone, `Salam! ${firstName ? `Mən ${firstName}. ` : ''}`)} target="_blank" rel="noreferrer"><MessageCircle size={15} strokeWidth={1.8} /> WhatsApp</a>}
        {studio.instagram && <a className="chip" href={`https://instagram.com/${studio.instagram.replace('@', '')}`} target="_blank" rel="noreferrer"><Instagram size={15} strokeWidth={1.8} /> Instagram</a>}
        {studio.address && <a className="chip" href={`https://maps.google.com/?q=${encodeURIComponent(studio.address)}`} target="_blank" rel="noreferrer"><MapPin size={15} strokeWidth={1.8} /> Xəritə</a>}
      </div>
      {studio.phone && <p className="muted small">Telefon: <span className="selectable">+{intlPhone(studio.phone)}</span></p>}

      {!isMember && (
        <div className="card join-card">
          <div><b>Bu salona gedirsiniz?</b><div className="muted">Qoşulun: salon "Mənim salonum" olacaq, admin sizi üzvlər siyahısında görəcək.</div></div>
          <button className="btn primary" onClick={async () => {
            const { error } = await supabase.rpc('join_studio', { p_studio_id: studioId })
            if (error) return notify(errText(error))
            setActiveStudio(studioId); await refresh(); setToast(`${studio.name} salonuna qoşuldunuz`)
          }}>Qoşul</button>
        </div>
      )}

      <div className={`card membership ${active ? '' : 'warn'}`}>
        {active ? (
          <>
            <div><b>{active.name}</b><div className="muted">{dateOnly(active.expires_on)} tarixinədək</div></div>
            <div className="credits">{active.credits_total === null ? '∞' : active.credits_total - active.credits_used}<small>dərs qalıb</small></div>
          </>
        ) : (
          <div className="stack">
            <div><b>Aktiv paketiniz yoxdur</b><div>Dərsə yazılmaq üçün studiyadan paket alın və ya sınaq dərsi istəyin. Admin paketi sizin hesabınıza əlavə edəcək.</div></div>
            {studio.phone && <a className="btn primary sm" href={waLink(studio.phone, askText)} target="_blank" rel="noreferrer">Studiyaya yaz: paket / sınaq dərsi</a>}
          </div>
        )}
      </div>

      <p className="rule with-icon"><Info size={16} strokeWidth={1.8} /><span>Dərsdən <b>{studio.cancel_cutoff_hours} saat</b> əvvələdək ləğv etsəniz, dərs paketinizə qaytarılır.
        Gözləmə siyahısından avtomatik keçdiyiniz dərsi istənilən vaxt cərimə olmadan ləğv edə bilərsiniz.
        {studio.require_confirmation && <> Dərsdən {studio.confirm_deadline_hours} saat əvvələdək <b>"Gəlirəm"</b> basmasanız, yeriniz başqasına verilir.</>}
      </span></p>

      <DayStrip value={day} onChange={setDay} />
      {favs.length > 0 && (
        <div className="seg small-seg">
          <button className={!onlyFav ? 'on' : ''} onClick={() => setOnlyFav(false)}>Bütün dərslər</button>
          <button className={onlyFav ? 'on' : ''} onClick={() => setOnlyFav(true)}><Star size={14} strokeWidth={1.8} /> Sevimli müəllimlərim</button>
        </div>
      )}

      {rows === null && <div className="spinner" />}
      {rows && visible.length === 0 && <p className="muted center-text">{onlyFav ? 'Bu gün sevimli müəllimlərinizin dərsi yoxdur.' : 'Bu gün dərs yoxdur.'}</p>}
      <div className="stack">
        {visible.map(r => {
          const free = r.capacity - r.taken
          const fav = r.instructor ? favs.includes(r.instructor) : false
          return (
            <div key={r.id} data-kind={r.kind} className={`card class ${r.is_cancelled ? 'dim' : ''} ${fav ? 'fav' : ''}`}>
              <div className="time"><b>{time(r.starts_at)}</b><small>{r.duration_min} dəq</small></div>
              <div className="grow">
                <b>{r.title}</b>
                <div className="muted">
                  {KINDS[r.kind] ?? r.kind}
                  {r.instructor && <> · <button className={`fav-btn ${fav ? 'on' : ''}`} onClick={() => toggleFav(r.instructor!)}
                    aria-label={fav ? 'Sevimlilərdən çıxar' : 'Sevimli müəllim et'}><Star size={13} strokeWidth={1.8} fill={fav ? 'currentColor' : 'none'} /> {r.instructor}</button></>}
                  {r.room && ` · ${r.room}`}
                </div>
                <div className="tags">
                  <span className="tag">{LEVELS[r.level] ?? 'Hər səviyyə'}</span>
                  {r.description && <button className="tag link-tag" onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? 'Bağla' : 'Ətraflı'}</button>}
                </div>
                {open === r.id && r.description && <p className="desc">{r.description}</p>}
                <div className={`spots ${free <= 0 ? 'full' : free <= 2 ? 'low' : ''}`}>
                  {free > 0 ? `${free} boş yer` : `Dolu${r.waitlist ? ` · gözləmədə ${r.waitlist}` : ''}`}
                  <span className="bar"><i style={{ width: `${Math.min(100, (r.taken / r.capacity) * 100)}%` }} /></span>
                </div>
                {!active && !r.my_status ? (
                  <span className="muted small">Yazılmaq üçün paket lazımdır</span>
                ) : (
                  <ClassActions classId={r.id} bookingId={r.my_booking_id} status={r.my_status} startsAt={r.starts_at}
                    cutoffHours={studio.cancel_cutoff_hours} hasSpot={free > 0} cancelled={r.is_cancelled}
                    durationMin={r.duration_min} selfCheckin={studio.self_checkin}
                    onDone={msg => { setToast(msg ?? null); void load() }} />
                )}
              </div>
            </div>
          )
        })}
      </div>
      <Toast text={toast} onClose={() => setToast(null)} />
    </>
  )
}
