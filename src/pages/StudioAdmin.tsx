import { ask, askDate, notify } from '../components/Dialog'
import { Hourglass, X } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase, errText, type Membership, type Plan, type Profile, type ScheduleRow, type Studio } from '../supabase'
import { useAuth } from '../auth'
import { addDays, dateOnly, KINDS, LEVELS, pad, startOfDay, time, ymd } from '../lib/format'
import DayStrip from '../components/DayStrip'

type Tab = 'classes' | 'clients' | 'plans' | 'settings'

export default function StudioAdmin() {
  const { studioId } = useParams() as { studioId: string }
  const { staff } = useAuth()
  const [studio, setStudio] = useState<Studio | null>(null)
  const [tab, setTab] = useState<Tab>('classes')
  const role = staff.find(s => s.studio_id === studioId)?.role
  const isAdmin = role === 'owner' || role === 'admin'

  const loadStudio = useCallback(async () => {
    const { data } = await supabase.from('studios').select('*').eq('id', studioId).single()
    setStudio(data as Studio)
  }, [studioId])
  useEffect(() => { void loadStudio() }, [loadStudio])

  if (!role) return <p className="muted">Bu studiyaya giriş icazəniz yoxdur.</p>
  if (!studio) return <div className="spinner" />

  return (
    <>
      <Link to="/admin" className="back">‹ İdarə</Link>
      <h1>{studio.name}</h1>
      {!studio.is_verified && (
        <div className="note"><Hourglass size={15} strokeWidth={1.8} className="ic-inline" /> Studiyanız platforma tərəfindən təsdiq gözləyir. Təsdiqə qədər ümumi siyahıda görünmür,
          amma dərs, paket və müştəri əlavə edib hazırlaşa bilərsiniz.</div>
      )}
      <div className="seg">
        <button className={tab === 'classes' ? 'on' : ''} onClick={() => setTab('classes')}>Dərslər</button>
        {isAdmin && <button className={tab === 'clients' ? 'on' : ''} onClick={() => setTab('clients')}>Üzvlər</button>}
        {isAdmin && <button className={tab === 'plans' ? 'on' : ''} onClick={() => setTab('plans')}>Paketlər</button>}
        {isAdmin && <button className={tab === 'settings' ? 'on' : ''} onClick={() => setTab('settings')}>Ayarlar</button>}
      </div>
      {tab === 'classes' && <ClassesTab studio={studio} isAdmin={isAdmin} />}
      {tab === 'clients' && <ClientsTab studio={studio} />}
      {tab === 'plans' && <PlansTab studio={studio} />}
      {tab === 'settings' && <SettingsTab studio={studio} isOwner={role === 'owner'} onSaved={loadStudio} />}
    </>
  )
}

/* ------------------------------ Dərslər ------------------------------ */
function ClassesTab({ studio, isAdmin }: { studio: Studio; isAdmin: boolean }) {
  const nav = useNavigate()
  const [day, setDay] = useState(startOfDay(new Date()))
  const [rows, setRows] = useState<ScheduleRow[] | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<ScheduleRow | null>(null)

  const load = useCallback(async () => {
    const { data } = await supabase.rpc('get_schedule', {
      p_studio_id: studio.id, p_from: day.toISOString(), p_to: addDays(day, 1).toISOString(),
    })
    setRows((data as ScheduleRow[]) ?? [])
  }, [studio.id, day])
  useEffect(() => { setRows(null); void load() }, [load])

  async function cancelClass(id: string) {
    if (!(await ask('Dərsi ləğv edək? Yazılanların hamısının dərsi paketlərinə qaytarılacaq.', true))) return
    const { error } = await supabase.from('classes').update({ is_cancelled: true }).eq('id', id)
    if (error) notify(errText(error)); else void load()
  }

  return (
    <>
      <DayStrip value={day} onChange={setDay} />
      {isAdmin && (showForm || editing
        ? <ClassForm studio={studio} defaultDay={day} existing={editing}
            onDone={() => { setShowForm(false); setEditing(null); void load() }} onCancel={() => { setShowForm(false); setEditing(null) }} />
        : <button className="btn primary block" onClick={() => setShowForm(true)}>+ Dərs əlavə et</button>)}
      {rows === null && <div className="spinner" />}
      {rows?.length === 0 && <p className="muted center-text">Bu gün üçün dərs yoxdur.</p>}
      <div className="stack">
        {rows?.map(r => (
          <div key={r.id} className={`card class ${r.is_cancelled ? 'dim' : ''}`}>
            <div className="time"><b>{time(r.starts_at)}</b><small>{r.duration_min} dəq</small></div>
            <div className="grow" onClick={() => nav(`/admin/${studio.id}/class/${r.id}`)} role="button">
              <b>{r.title}</b>{r.is_cancelled && <span className="badge gray">Ləğv edilib</span>}
              <div className="muted">{KINDS[r.kind] ?? r.kind}{r.instructor && ` · ${r.instructor}`} · {LEVELS[r.level] ?? ''}</div>
              <div className="spots">{r.taken}/{r.capacity} yazılıb{r.waitlist > 0 && ` · gözləmədə ${r.waitlist}`}
                <span className="bar"><i style={{ width: `${Math.min(100, (r.taken / r.capacity) * 100)}%` }} /></span></div>
              <span className="link">Siyahı və check-in ›</span>
            </div>
            {isAdmin && !r.is_cancelled && new Date(r.starts_at) > new Date() && (
              <div className="col-actions">
                <button className="btn link sm" onClick={() => { setEditing(r); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Düzəlt</button>
                <button className="btn link sm" onClick={() => cancelClass(r.id)}>Ləğv</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

function ClassForm({ studio, defaultDay, existing, onDone, onCancel }: {
  studio: Studio; defaultDay: Date; existing: ScheduleRow | null; onDone: () => void; onCancel: () => void
}) {
  const st = existing ? new Date(existing.starts_at) : null
  const [f, setF] = useState({
    title: existing?.title ?? '', kind: existing?.kind ?? 'yoga', instructor: existing?.instructor ?? '', room: existing?.room ?? '',
    level: existing?.level ?? 'all', description: existing?.description ?? '',
    date: st ? ymd(st) : ymd(defaultDay), time: st ? `${pad(st.getHours())}:${pad(st.getMinutes())}` : '19:00',
    duration: existing?.duration_min ?? 60, capacity: existing?.capacity ?? 12, weeks: 1,
  })
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF({ ...f, [k]: ['duration', 'capacity', 'weeks'].includes(k) ? Number(e.target.value) : e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    const base = new Date(`${f.date}T${f.time}:00`)
    const fields = {
      title: f.title.trim(), kind: f.kind, instructor: f.instructor.trim() || null, room: f.room.trim() || null,
      level: f.level, description: f.description.trim() || null, duration_min: f.duration, capacity: f.capacity,
    }
    setBusy(true)
    const { error } = existing
      ? await supabase.from('classes').update({ ...fields, starts_at: base.toISOString() }).eq('id', existing.id)
      : await supabase.from('classes').insert(Array.from({ length: f.weeks }, (_, i) => ({
          ...fields, studio_id: studio.id, starts_at: addDays(base, i * 7).toISOString(),
        })))
    setBusy(false)
    if (error) notify(errText(error)); else onDone()
  }

  return (
    <form className="card stack highlight" onSubmit={submit}>
      <b>{existing ? 'Dərsi düzəlt' : 'Yeni dərs'}</b>
      <label>Dərsin adı<input id="cf-title" required value={f.title} onChange={set('title')} placeholder="məs. Hatha Yoga" /></label>
      <div className="grid2">
        <label>Növ<select id="cf-kind" value={f.kind} onChange={set('kind')}>
          {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Səviyyə<select id="cf-level" value={f.level} onChange={set('level')}>
          {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Müəllim<input id="cf-inst" value={f.instructor} onChange={set('instructor')} /></label>
        <label>Zal<input id="cf-room" value={f.room} onChange={set('room')} /></label>
        <label>Tarix<input id="cf-date" type="date" required value={f.date} onChange={set('date')} /></label>
        <label>Saat<input id="cf-time" type="time" required value={f.time} onChange={set('time')} /></label>
        <label>Müddət (dəq)<input id="cf-dur" type="number" min={10} value={f.duration} onChange={set('duration')} /></label>
        <label>Tutum (nəfər)<input id="cf-cap" type="number" min={1} value={f.capacity} onChange={set('capacity')} /></label>
      </div>
      <label>Təsvir (müştəri "Ətraflı" basanda görür)
        <textarea id="cf-desc" rows={2} value={f.description} onChange={set('description')} placeholder="məs. Bel və duruş üçün yumşaq dərs. Mat və su götürün." /></label>
      {!existing && (
        <label>Neçə həftə təkrarlansın<select id="cf-weeks" value={f.weeks} onChange={set('weeks')}>
          {[1, 2, 4, 8, 12].map(n => <option key={n} value={n}>{n === 1 ? 'Təkrarlanmasın' : `${n} həftə`}</option>)}</select></label>
      )}
      {existing && existing.taken > 0 && <small className="muted">Bu dərsə {existing.taken} nəfər yazılıb. Saatı dəyişsəniz, onlara xəbər verin.</small>}
      <div className="row">
        <button className="btn primary grow" disabled={busy}>Yadda saxla</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Bağla</button>
      </div>
    </form>
  )
}

/* ------------------------------ Müştərilər ------------------------------ */

interface Member {
  user_id: string; full_name: string; phone: string | null; email: string | null; source: 'self' | 'admin'; joined_at: string
  credits_left: number | null; has_active: boolean; expires_on: string | null; attended: number; last_visit: string | null
}
type MFilter = 'all' | 'new' | 'nopkg'

function ClientsTab({ studio }: { studio: Studio }) {
  const [q, setQ] = useState('')
  const [found, setFound] = useState<Profile[]>([])
  const [sel, setSel] = useState<Profile | null>(null)
  const [members, setMembers] = useState<Member[] | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [filter, setFilter] = useState<MFilter>('all')

  const load = useCallback(async () => {
    const [m, p] = await Promise.all([
      supabase.rpc('get_members', { p_studio_id: studio.id }),
      supabase.from('plans').select('*').eq('studio_id', studio.id).eq('is_active', true).order('price'),
    ])
    setMembers((m.data as Member[]) ?? [])
    setPlans((p.data as Plan[]) ?? [])
  }, [studio.id])
  useEffect(() => { void load() }, [load])

  useEffect(() => {
    if (q.trim().length < 3) { setFound([]); return }
    const t = setTimeout(async () => {
      const { data } = await supabase.rpc('find_clients', { p_studio_id: studio.id, p_query: q })
      setFound((data as Profile[]) ?? [])
    }, 300)
    return () => clearTimeout(t)
  }, [q, studio.id])

  const weekAgo = Date.now() - 7 * 86400_000
  const isNew = (m: Member) => new Date(m.joined_at).getTime() > weekAgo
  const list = (members ?? []).filter(m => filter === 'all' || (filter === 'new' ? isNew(m) : !m.has_active))
  const memberIds = new Set((members ?? []).map(m => m.user_id))
  const toProfile = (m: Member): Profile => ({ id: m.user_id, full_name: m.full_name, phone: m.phone, email: m.email })

  return (
    <>
      <div className="stats four">
        <div className="card"><b>{members?.length ?? '–'}</b><small>üzv</small></div>
        <div className="card"><b>{(members ?? []).filter(isNew).length}</b><small>bu həftə yeni</small></div>
        <div className="card"><b>{(members ?? []).filter(m => !m.has_active).length}</b><small>paketsiz</small></div>
        <div className="card"><b>{(members ?? []).filter(m => m.last_visit && new Date(m.last_visit).getTime() > weekAgo).length}</b><small>bu həftə gəlib</small></div>
      </div>

      <input id="member-search" className="search" placeholder="Axtar: ad, telefon, e-poçt (min. 3 hərf)" value={q} onChange={e => setQ(e.target.value)} />
      <small className="muted">Üzv olmayan şəxsi yalnız tam telefon nömrəsi və ya e-poçtu ilə tapa bilərsiniz.</small>
      {found.length > 0 && !sel && (
        <div className="stack top-gap">
          {found.map(p => (
            <button key={p.id} className="card row link-card" onClick={() => setSel(p)}>
              <div className="grow left"><b>{p.full_name || '—'}</b><div className="muted">{p.phone} · {p.email}</div></div>
              {!memberIds.has(p.id) && <span className="tag">Üzv deyil</span>}
              <span className="chev">›</span>
            </button>
          ))}
        </div>
      )}
      {q.trim().length >= 3 && found.length === 0 && !sel && (
        <p className="muted">Tapılmadı. Şəxs əvvəlcə tətbiqdə qeydiyyatdan keçməlidir. Ona deyin ki, qeydiyyatda sizin salonu seçsin.</p>
      )}
      {sel && <ClientCard studio={studio} client={sel} plans={plans} isMember={memberIds.has(sel.id)}
        onChanged={() => void load()} onClose={() => { setSel(null); setQ(''); void load() }} />}

      <div className="seg small-seg top-gap">
        <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>Hamısı</button>
        <button className={filter === 'new' ? 'on' : ''} onClick={() => setFilter('new')}>Yeni</button>
        <button className={filter === 'nopkg' ? 'on' : ''} onClick={() => setFilter('nopkg')}>Paketsiz</button>
      </div>
      {plans.length === 0 && <div className="note">Əvvəlcə "Paketlər" bölməsində paket növü yaradın.</div>}
      {members === null && <div className="spinner" />}
      {members && list.length === 0 && <p className="muted center-text">Bu siyahıda heç kim yoxdur.</p>}
      <div className="stack">
        {list.map(m => (
          <button key={m.user_id} className="card row link-card" onClick={() => { setSel(toProfile(m)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
            <div className="grow left">
              <b>{m.full_name || m.email}</b>
              <div className="muted">{m.attended} gəliş{m.last_visit && ` · son: ${dateOnly(m.last_visit.slice(0, 10))}`}</div>
              <div className="tags">
                {isNew(m) && <span className="tag vip">Yeni{m.source === 'self' ? ' · özü qoşulub' : ''}</span>}
                {!m.has_active && <span className="tag warn-tag">Paket yoxdur</span>}
                {m.has_active && m.expires_on && <span className="tag">{dateOnly(m.expires_on)}-dək</span>}
              </div>
            </div>
            <div className="credits sm">{m.has_active ? (m.credits_left === null ? '∞' : m.credits_left) : '–'}</div>
          </button>
        ))}
      </div>
    </>
  )
}

const PAY: Record<string, string> = { cash: 'nağd', card: 'kart', transfer: 'köçürmə', online: 'onlayn', free: 'pulsuz' }

function ClientCard({ studio, client, plans, isMember, onChanged, onClose }: {
  studio: Studio; client: Profile; plans: Plan[]; isMember: boolean; onChanged: () => void; onClose: () => void
}) {
  const [mems, setMems] = useState<Membership[]>([])
  const [planId, setPlanId] = useState(plans[0]?.id ?? '')
  const [start, setStart] = useState(ymd(new Date()))
  const [amount, setAmount] = useState<string>('')
  const [method, setMethod] = useState('cash')
  const [busy, setBusy] = useState(false)
  const today = ymd(new Date())

  const load = useCallback(async () => {
    const { data } = await supabase.from('memberships').select('*').eq('studio_id', studio.id).eq('user_id', client.id)
      .order('expires_on', { ascending: false })
    setMems((data as Membership[]) ?? [])
  }, [studio.id, client.id])
  useEffect(() => { void load() }, [load])
  useEffect(() => { if (!planId && plans[0]) setPlanId(plans[0].id) }, [plans, planId])
  const plan = plans.find(p => p.id === planId)

  async function assign(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    const { error } = await supabase.rpc('assign_membership', {
      p_studio_id: studio.id, p_user_id: client.id, p_plan_id: planId, p_starts_on: start,
      p_amount: amount === '' ? null : Number(amount), p_method: method,
    })
    setBusy(false)
    if (error) return notify(errText(error))
    setAmount(''); void load(); onChanged()
    void notify(`${client.full_name}: paket əlavə olundu`)
  }
  async function addMember() {
    const { error } = await supabase.rpc('add_member', { p_studio_id: studio.id, p_user_id: client.id })
    if (error) return notify(errText(error))
    onChanged(); void notify(`${client.full_name} üzv kimi əlavə olundu`)
  }
  async function removeMember() {
    if (!(await ask(`${client.full_name} üzvlər siyahısından çıxarılsın? Gəliş tarixçəsi və paketləri silinməyəcək.`, true))) return
    const { error } = await supabase.rpc('remove_member', { p_studio_id: studio.id, p_user_id: client.id })
    if (error) return notify(errText(error))
    onClose()
  }

  async function freeze(m: Membership) {
    const until = await askDate('Abunəlik hansı tarixədək dondurulsun? Bitmə tarixi bu qədər gün uzanacaq.', ymd(addDays(new Date(), 7)))
    if (!until) return
    const { error } = await supabase.rpc('freeze_membership', { p_membership_id: m.id, p_until: until })
    if (error) notify(errText(error)); else void load()
  }

  return (
    <div className="card stack highlight">
      <div className="row between">
        <div><b>{client.full_name}</b><div className="muted">{client.phone} · {client.email}</div></div>
        <button className="btn link sm" onClick={onClose} aria-label="Bağla"><X size={18} /></button>
      </div>
      {!isMember && (
        <div className="note row between">
          <span>Bu şəxs hələ sizin üzvünüz deyil.</span>
          <button className="btn primary sm" onClick={addMember}>Üzv kimi əlavə et</button>
        </div>
      )}
      {mems.map(m => (
        <div key={m.id} className={`row between sub ${m.expires_on < today ? 'dim' : ''}`}>
          <div><b>{m.name}</b><div className="muted">
            {dateOnly(m.starts_on)} – {dateOnly(m.expires_on)}
            {m.frozen_until && m.frozen_until >= today && ` · dondurulub ${dateOnly(m.frozen_until)}-dək`}</div></div>
          <div className="row">
            <span className="credits sm">{m.credits_total === null ? '∞' : m.credits_total - m.credits_used}</span>
            {m.expires_on >= today && <button className="btn ghost sm" onClick={() => freeze(m)}>Dondur</button>}
          </div>
        </div>
      ))}
      {plans.length > 0 && (
        <form className="stack" onSubmit={assign}>
          <b>Yeni paket ver</b>
          <div className="grid2">
            <label>Paket<select value={planId} onChange={e => setPlanId(e.target.value)}>
              {plans.map(p => <option key={p.id} value={p.id}>{p.name} — {p.price} ₼</option>)}</select></label>
            <label>Başlama<input type="date" value={start} onChange={e => setStart(e.target.value)} /></label>
            <label>Ödənilən (₼)<input type="number" step="0.01" min={0} placeholder={plan ? String(plan.price) : ''}
              value={amount} onChange={e => setAmount(e.target.value)} /></label>
            <label>Ödəniş<select value={method} onChange={e => setMethod(e.target.value)}>
              {Object.entries(PAY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          </div>
          <button className="btn primary" disabled={busy || !planId}>Paketi əlavə et</button>
        </form>
      )}
      {isMember && <button className="btn link sm left-btn danger-text" onClick={removeMember}>Üzvlükdən çıxar</button>}
    </div>
  )
}

/* ------------------------------ Paketlər ------------------------------ */
function PlansTab({ studio }: { studio: Studio }) {
  const [plans, setPlans] = useState<Plan[]>([])
  const [f, setF] = useState({ name: '', credits: '8', unlimited: false, valid_days: 30, price: 80 })

  const load = useCallback(async () => {
    const { data } = await supabase.from('plans').select('*').eq('studio_id', studio.id).order('created_at')
    setPlans((data as Plan[]) ?? [])
  }, [studio.id])
  useEffect(() => { void load() }, [load])

  async function add(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('plans').insert({
      studio_id: studio.id, name: f.name.trim(), credits: f.unlimited ? null : Number(f.credits),
      valid_days: f.valid_days, price: f.price,
    })
    if (error) return notify(errText(error))
    setF({ ...f, name: '' }); void load()
  }
  async function toggle(p: Plan) {
    await supabase.from('plans').update({ is_active: !p.is_active }).eq('id', p.id); void load()
  }

  return (
    <>
      <div className="stack">
        {plans.map(p => (
          <div key={p.id} className={`card row ${p.is_active ? '' : 'dim'}`}>
            <div className="grow"><b>{p.name}</b>
              <div className="muted">{p.credits ?? 'Limitsiz'} dərs · {p.valid_days} gün · {p.price} ₼</div></div>
            <button className="btn ghost sm" onClick={() => toggle(p)}>{p.is_active ? 'Gizlət' : 'Aktiv et'}</button>
          </div>
        ))}
      </div>
      <h2>Yeni paket növü</h2>
      <form className="card stack" onSubmit={add}>
        <label>Ad<input required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="məs. 8 dərs / ay" /></label>
        <div className="grid2">
          <label>Dərs sayı<input type="number" min={1} disabled={f.unlimited} value={f.credits} onChange={e => setF({ ...f, credits: e.target.value })} /></label>
          <label className="check"><input type="checkbox" checked={f.unlimited} onChange={e => setF({ ...f, unlimited: e.target.checked })} /> Limitsiz</label>
          <label>Müddət (gün)<input type="number" min={1} value={f.valid_days} onChange={e => setF({ ...f, valid_days: Number(e.target.value) })} /></label>
          <label>Qiymət (₼)<input type="number" min={0} step="0.01" value={f.price} onChange={e => setF({ ...f, price: Number(e.target.value) })} /></label>
        </div>
        <button className="btn primary">Əlavə et</button>
      </form>
    </>
  )
}

/* ------------------------------ Ayarlar ------------------------------ */
const ROLE_AZ: Record<string, string> = { owner: 'Sahib', admin: 'Admin', instructor: 'Müəllim' }
interface Stats { classes_count: number; avg_fill_pct: number | null; attended: number; no_shows: number; late_cancels: number; revenue: number }

function SettingsTab({ studio, isOwner, onSaved }: { studio: Studio; isOwner: boolean; onSaved: () => void }) {
  const [f, setF] = useState(studio)
  const [stats, setStats] = useState<Stats | null>(null)
  const [staffEmail, setStaffEmail] = useState('')
  const [staffRole, setStaffRole] = useState('instructor')
  const [team, setTeam] = useState<{ user_id: string; full_name: string; email: string; role: string }[]>([])
  const loadTeam = useCallback(async () => {
    const { data } = await supabase.rpc('get_staff', { p_studio_id: studio.id })
    setTeam((data as never) ?? [])
  }, [studio.id])
  useEffect(() => { void loadTeam() }, [loadTeam])
  async function removeStaff(uid: string, name: string) {
    if (!(await ask(`${name} komandadan çıxarılsın? Studiyanın idarə panelinə girişi dərhal bağlanacaq.`, true))) return
    const { error } = await supabase.rpc('remove_staff', { p_studio_id: studio.id, p_user_id: uid })
    if (error) notify(errText(error)); else void loadTeam()
  }

  useEffect(() => {
    supabase.rpc('studio_stats', { p_studio_id: studio.id, p_days: 30 }).then(({ data }) => setStats((data as Stats[])?.[0] ?? null))
  }, [studio.id])

  async function save(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('studios').update({
      name: f.name, address: f.address, phone: f.phone, instagram: f.instagram,
      cancel_cutoff_hours: f.cancel_cutoff_hours, require_confirmation: f.require_confirmation,
      confirm_deadline_hours: f.confirm_deadline_hours, self_checkin: f.self_checkin,
    }).eq('id', studio.id)
    if (error) return notify(errText(error))
    notify('Yadda saxlanıldı'); onSaved()
  }
  async function addStaff(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.rpc('add_staff', { p_studio_id: studio.id, p_email: staffEmail, p_role: staffRole })
    if (error) return notify(errText(error))
    notify('Əlavə olundu'); setStaffEmail(''); void loadTeam()
  }
  const total = stats ? stats.attended + stats.no_shows : 0

  return (
    <>
      <h2>Son 30 gün</h2>
      {stats && (
        <div className="stats">
          <div className="card"><b>{stats.classes_count}</b><small>dərs</small></div>
          <div className="card"><b>{stats.avg_fill_pct ?? 0}%</b><small>orta doluluq</small></div>
          <div className="card"><b>{total ? Math.round((stats.no_shows / total) * 100) : 0}%</b><small>gəlməyənlər</small></div>
          <div className="card"><b>{stats.late_cancels}</b><small>gec ləğv</small></div>
          <div className="card wide"><b>{Number(stats.revenue).toFixed(2)} ₼</b><small>satılan paketlər</small></div>
        </div>
      )}

      <h2>Qaydalar və məlumat</h2>
      <form className="card stack" onSubmit={save}>
        <label>Ad<input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
        <label>Ünvan<input value={f.address ?? ''} onChange={e => setF({ ...f, address: e.target.value })} /></label>
        <div className="grid2">
          <label>Telefon (WhatsApp)<input placeholder="+994 12 555 00 11" value={f.phone ?? ''} onChange={e => setF({ ...f, phone: e.target.value })} /></label>
          <label>Instagram<input value={f.instagram ?? ''} onChange={e => setF({ ...f, instagram: e.target.value })} /></label>
        </div>
        <label>Pulsuz ləğv: dərsdən neçə saat əvvələdək
          <input type="number" min={0} max={168} value={f.cancel_cutoff_hours} onChange={e => setF({ ...f, cancel_cutoff_hours: Number(e.target.value) })} /></label>
        <label className="check"><input id="st-selfcheck" type="checkbox" checked={f.self_checkin}
          onChange={e => setF({ ...f, self_checkin: e.target.checked })} /> Müştəri studiyada özü "Studiyadayam" basaraq qeyd olunsun</label>
        <label className="check"><input type="checkbox" checked={f.require_confirmation}
          onChange={e => setF({ ...f, require_confirmation: e.target.checked })} /> Müştəri gəlişini təsdiq etməlidir ("Gəlirəm")</label>
        {f.require_confirmation && (
          <label>Təsdiq etməyənin yeri dərsdən neçə saat əvvəl boşaldılsın
            <input type="number" min={0} max={48} value={f.confirm_deadline_hours} onChange={e => setF({ ...f, confirm_deadline_hours: Number(e.target.value) })} />
            <small className="muted">Avtomatik boşaltma üçün <code>supabase/optional_auto_release.sql</code> quraşdırılmalıdır.</small></label>
        )}
        <button className="btn primary">Yadda saxla</button>
      </form>

      {isOwner && (
        <>
          <h2>Komanda</h2>
          <div className="card stack">
            {team.map(t => (
              <div key={t.user_id} className="row between">
                <div><b>{t.full_name || t.email}</b><div className="muted">{ROLE_AZ[t.role]} · {t.email}</div></div>
                {t.role !== 'owner' && <button className="btn link sm" onClick={() => removeStaff(t.user_id, t.full_name || t.email)}>Çıxar</button>}
              </div>
            ))}
          </div>
          <form className="card stack" onSubmit={addStaff}>
            <label>İşçinin e-poçtu (tətbiqdə qeydiyyatdan keçmiş olmalıdır)
              <input type="email" required value={staffEmail} onChange={e => setStaffEmail(e.target.value)} /></label>
            <label>Rol<select value={staffRole} onChange={e => setStaffRole(e.target.value)}>
              <option value="instructor">Müəllim (siyahı və check-in)</option>
              <option value="admin">Admin (hər şey)</option></select></label>
            <button className="btn primary">Əlavə et</button>
          </form>
        </>
      )}
    </>
  )
}
