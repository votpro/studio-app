import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, ChevronRight, Hourglass, Instagram, MapPin, Pencil, Phone, Plus, Search, X } from 'lucide-react'
import { errText, supabase, type Studio } from '../../supabase'
import { notify } from '../../components/Dialog'
import { Ini, PageHead } from '../ui'

const EMPTY = { id: '', name: '', address: '', phone: '', instagram: '', is_verified: true }
type Filter = 'all' | 'ok' | 'wait'

export default function Studios() {
  const [rows, setRows] = useState<Studio[] | null>(null)
  const [q, setQ] = useState('')
  const [f, setF] = useState<Filter>('all')
  const [form, setForm] = useState<typeof EMPTY | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data } = await supabase.from('studios').select('*').order('name')
    setRows((data as Studio[]) ?? [])
  }, [])
  useEffect(() => { void load() }, [load])
  useEffect(() => {
    if (!form) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setForm(null) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [form])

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

  const all = rows ?? []
  const list = all
    .filter(s => f === 'all' || (f === 'ok' ? s.is_verified : !s.is_verified))
    .filter(s => !q || `${s.name} ${s.address ?? ''} ${s.phone ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm(v => v && { ...v, [k]: e.target.value })
  const edit = (s: Studio) => setForm({ id: s.id, name: s.name, address: s.address ?? '', phone: s.phone ?? '', instagram: s.instagram ?? '', is_verified: s.is_verified })
  const tabs: [Filter, string, number][] = [['all', 'Hamısı', all.length], ['ok', 'Təsdiqlənib', all.filter(s => s.is_verified).length], ['wait', 'Gözləyir', all.filter(s => !s.is_verified).length]]

  return (
    <>
      <PageHead title="Müəssisələr" sub="Studiyaları əlavə edin, məlumatlarını yeniləyin və təsdiqləyin."
        action={<button className="btn primary row" style={{ gap: 6 }} onClick={() => setForm({ ...EMPTY })}><Plus size={16} />Yeni müəssisə</button>} />

      <section className="card table-card">
        <div className="table-head">
          <div className="search-box"><Search size={16} /><input placeholder="Ad, ünvan və ya telefon" value={q} onChange={e => setQ(e.target.value)} aria-label="Axtar" /></div>
          <div className="seg" role="tablist">
            {tabs.map(([k, l, n]) => <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l} <span className="muted">{n}</span></button>)}
          </div>
        </div>
        {rows === null ? <div style={{ padding: 30 }}><div className="spinner" /></div> : (
          <div className="table-scroll">
            <table className="tbl">
              <thead><tr><th>Müəssisə</th><th className="hide-sm">Əlaqə</th><th>Status</th><th /></tr></thead>
              <tbody>
                {list.map(s => (
                  <tr key={s.id}>
                    <td><Link to={`/studios/${s.id}`} className="who"><Ini name={s.name} square /><span><b>{s.name}</b>
                      <small>{s.address ? <><MapPin size={11} style={{ verticalAlign: -1 }} /> {s.address}</> : 'Ünvan yoxdur'}</small></span></Link></td>
                    <td className="hide-sm">
                      <div className="stack" style={{ gap: 2, fontSize: 13 }}>
                        {s.phone && <span className="row" style={{ gap: 6 }}><Phone size={12} className="muted" />{s.phone}</span>}
                        {s.instagram && <span className="row" style={{ gap: 6 }}><Instagram size={12} className="muted" />{s.instagram}</span>}
                        {!s.phone && !s.instagram && <span className="muted">—</span>}
                      </div>
                    </td>
                    <td className="nowrap">{s.is_verified
                      ? <span className="badge green"><BadgeCheck size={12} />Təsdiqlənib</span>
                      : <span className="badge amber"><Hourglass size={12} />Gözləyir</span>}</td>
                    <td><div className="row-actions">
                      <button className="icon-btn" aria-label={`${s.name}: redaktə et`} title="Redaktə et" onClick={() => edit(s)}><Pencil size={15} /></button>
                      <Link className="icon-btn" to={`/studios/${s.id}`} aria-label={`${s.name}: idarə et`} title="İdarə et"><ChevronRight size={16} /></Link>
                    </div></td>
                  </tr>
                ))}
                {!list.length && <tr><td colSpan={4} className="empty">Müəssisə tapılmadı</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {form && (
        <div className="sheet-bg" onMouseDown={e => { if (e.target === e.currentTarget) setForm(null) }}>
          <form className="sheet" onSubmit={save} role="dialog" aria-modal="true" aria-label={form.id ? 'Müəssisəni redaktə et' : 'Yeni müəssisə'}>
            <div className="sheet-h">
              <div><h2 style={{ fontSize: 18 }}>{form.id ? 'Müəssisəni redaktə et' : 'Yeni müəssisə'}</h2><p>Məlumatlar istifadəçilərə dərhal görünür.</p></div>
              <button type="button" className="icon-btn" aria-label="Bağla" onClick={() => setForm(null)}><X size={16} /></button>
            </div>
            <label>Ad<input required autoFocus value={form.name} onChange={set('name')} placeholder="məs. Lotus Yoga Studio" /></label>
            <label>Ünvan<input value={form.address} onChange={set('address')} placeholder="Bakı, Nizami küç. 10" /></label>
            <label>Telefon<input type="tel" value={form.phone} onChange={set('phone')} placeholder="+994 12 555 00 11" /></label>
            <label>Instagram<input value={form.instagram} onChange={set('instagram')} placeholder="@studio" /></label>
            <label className="switch"><input type="checkbox" checked={form.is_verified} onChange={e => setForm(v => v && { ...v, is_verified: e.target.checked })} />
              <span>Təsdiqlənib<small>İstifadəçilər bu müəssisəni görür və qoşula bilir</small></span></label>
            <div className="sheet-foot">
              <button type="button" className="btn ghost" onClick={() => setForm(null)}>Ləğv et</button>
              <button className="btn primary" disabled={busy}>{busy ? 'Saxlanılır…' : 'Yadda saxla'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
