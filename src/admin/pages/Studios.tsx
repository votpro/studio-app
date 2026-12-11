import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Hourglass, Pencil } from 'lucide-react'
import { errText, supabase, type Studio } from '../../supabase'
import { notify } from '../../components/Dialog'

type Row = Studio & { members?: number }
const EMPTY = { id: '', name: '', address: '', phone: '', instagram: '', is_verified: true }

export default function Studios() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [q, setQ] = useState('')
  const [form, setForm] = useState<typeof EMPTY | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data } = await supabase.from('studios').select('*').order('name')
    setRows((data as Row[]) ?? [])
  }, [])
  useEffect(() => { void load() }, [load])

  async function save(e: FormEvent) {
    e.preventDefault(); if (!form) return
    setBusy(true)
    const { error } = await supabase.rpc('admin_save_studio', {
      p_id: form.id || null, p_name: form.name.trim(), p_address: form.address.trim() || null,
      p_phone: form.phone.trim() || null, p_instagram: form.instagram.trim() || null, p_is_verified: form.is_verified,
    })
    setBusy(false)
    if (error) return notify(errText(error))
    setForm(null); void load()
  }

  const list = (rows ?? []).filter(s => !q || `${s.name} ${s.address ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm(f => f && { ...f, [k]: e.target.value })

  return (
    <>
      <div className="row between"><h1>Müəssisələr</h1>{!form && <button className="btn primary" onClick={() => setForm({ ...EMPTY })}>+ Yeni müəssisə</button>}</div>
      {form && (
        <form className="card stack" onSubmit={save}>
          <b>{form.id ? 'Müəssisəni redaktə et' : 'Yeni müəssisə'}</b>
          <label>Ad<input required value={form.name} onChange={set('name')} placeholder="məs. Lotus Yoga Studio" /></label>
          <label>Ünvan<input value={form.address} onChange={set('address')} placeholder="Bakı, Nizami küç. 10" /></label>
          <div className="grid2">
            <label>Telefon<input type="tel" value={form.phone} onChange={set('phone')} placeholder="+994 12 555 00 11" /></label>
            <label>Instagram<input value={form.instagram} onChange={set('instagram')} placeholder="@studio" /></label>
          </div>
          <label className="check"><input type="checkbox" checked={form.is_verified} onChange={e => setForm(f => f && { ...f, is_verified: e.target.checked })} />
            <span>Təsdiqlənib: istifadəçilər bu müəssisəni görür və qoşula bilir</span></label>
          <div className="row gap"><button className="btn primary" disabled={busy}>Yadda saxla</button><button type="button" className="btn ghost" onClick={() => setForm(null)}>Ləğv et</button></div>
        </form>
      )}
      <input className="search" placeholder="Ad və ya ünvanla axtar" value={q} onChange={e => setQ(e.target.value)} />
      {rows === null ? <div className="spinner" /> : (
        <div className="stack">
          {list.map(s => (
            <div key={s.id} className="card row">
              <div className="avatar">{s.name.slice(0, 1).toUpperCase()}</div>
              <Link to={`/studios/${s.id}`} className="grow">
                <b>{s.name}</b>{' '}
                {s.is_verified ? <span className="badge green"><BadgeCheck size={12} /> Təsdiqlənib</span> : <span className="badge amber"><Hourglass size={12} /> Gözləyir</span>}
                <div className="muted">{[s.address, s.phone, s.instagram].filter(Boolean).join(' · ') || 'Məlumat yoxdur'}</div>
              </Link>
              <button className="btn link sm" aria-label="Redaktə et" onClick={() => setForm({ id: s.id, name: s.name, address: s.address ?? '', phone: s.phone ?? '', instagram: s.instagram ?? '', is_verified: s.is_verified })}><Pencil size={16} /></button>
              <Link to={`/studios/${s.id}`} className="chev">›</Link>
            </div>
          ))}
          {!list.length && <p className="muted">Müəssisə tapılmadı.</p>}
        </div>
      )}
    </>
  )
}
