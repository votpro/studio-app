import { notify } from '../components/Dialog'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, errText } from '../supabase'
import { useAuth } from '../auth'

const ROLE = { owner: 'Sahib', admin: 'Admin', instructor: 'Müəllim' }

export default function AdminHome() {
  const { staff, refresh } = useAuth()
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [busy, setBusy] = useState(false)

  async function create(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    const { data, error } = await supabase.rpc('create_studio', { p_name: name.trim(), p_address: address.trim() || null })
    setBusy(false)
    if (error) return notify(errText(error))
    await refresh()
    nav(`/admin/${data}`)
  }

  return (
    <>
      <h1>Studiya idarəsi</h1>
      {staff.length > 0 && (
        <div className="stack">
          {staff.map(s => (
            <Link key={s.studio_id} to={`/admin/${s.studio_id}`} className="card row link-card">
              <div className="avatar">{s.studios?.name.slice(0, 1).toUpperCase()}</div>
              <div className="grow"><b>{s.studios?.name}</b><div className="muted">{ROLE[s.role]}</div></div>
              <span className="chev">›</span>
            </Link>
          ))}
        </div>
      )}
      <h2>{staff.length ? 'Yeni studiya əlavə et' : 'Studiya sahibisiniz? Studiyanızı yaradın'}</h2>
      <form className="card stack" onSubmit={create}>
        <label>Studiyanın adı<input required value={name} onChange={e => setName(e.target.value)} placeholder="məs. Lotus Yoga" /></label>
        <label>Ünvan<input value={address} onChange={e => setAddress(e.target.value)} placeholder="Bakı, Nizami küç. 10" /></label>
        <button className="btn primary" disabled={busy}>Yarat</button>
      </form>
    </>
  )
}
