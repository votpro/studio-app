import { useEffect, useState } from 'react'
import { supabase, errText } from '../supabase'
import { useAuth } from '../auth'
import { notify } from '../components/Dialog'
import { intlPhone } from '../lib/format'

interface S { id: string; name: string; address: string | null }

/** Qeydiyyatdan sonra: salonu seçmək və ya adminin əlavə etməsini gözləmək */
export default function Onboarding({ onSkip }: { onSkip?: () => void }) {
  const { profile, refresh, setActiveStudio } = useAuth()
  const [list, setList] = useState<S[] | null>(null)
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    supabase.from('studios').select('id, name, address').eq('is_verified', true).order('name')
      .then(({ data }) => setList((data as S[]) ?? []))
  }, [])

  async function join(s: S) {
    setBusy(s.id)
    const { error } = await supabase.rpc('join_studio', { p_studio_id: s.id })
    setBusy(null)
    if (error) return notify(errText(error))
    setActiveStudio(s.id)
    await refresh()
  }

  const shown = (list ?? []).filter(s => s.name.toLowerCase().includes(q.toLowerCase()))
  const first = profile?.full_name?.split(' ')[0] ?? ''

  return (
    <div className="page onboarding">
      <span className="logo-mark" aria-hidden="true" />
      <h1 className="center-text-h">Xoş gəlmisiniz{first && `, ${first}`}!</h1>
      <p className="muted center-text-p">Hansı yoga və ya pilates salonuna gedirsiniz? Seçin, cədvəl və dərsləriniz burada görünəcək.</p>

      <input id="ob-search" className="search" placeholder="Salon axtar..." value={q} onChange={e => setQ(e.target.value)} />
      {list === null && <div className="spinner" />}
      <div className="stack">
        {shown.map(s => (
          <div key={s.id} className="card row">
            <div className="avatar">{s.name.slice(0, 1).toUpperCase()}</div>
            <div className="grow"><b>{s.name}</b>{s.address && <div className="muted">{s.address}</div>}</div>
            <button className="btn primary sm" disabled={busy !== null} onClick={() => join(s)}>{busy === s.id ? '...' : 'Seç'}</button>
          </div>
        ))}
      </div>

      <div className="card stack wait-admin">
        <b>Salonunuz siyahıda yoxdur?</b>
        <span>Admininizə bu məlumatı deyin, o sizi öz salonuna əlavə edəcək:</span>
        <div className="kv"><span className="muted">Ad</span><b>{profile?.full_name}</b></div>
        {profile?.phone && <div className="kv"><span className="muted">Telefon</span><b className="selectable">+{intlPhone(profile.phone)}</b></div>}
        <div className="kv"><span className="muted">E-poçt</span><b className="selectable">{profile?.email}</b></div>
        <button className="btn ghost" onClick={() => refresh()}>Admin əlavə etdi, yenilə</button>
      </div>
      {onSkip && <button className="btn link block" onClick={onSkip}>Sonra seçərəm</button>}
      <button className="btn link block muted-link" onClick={() => supabase.auth.signOut()}>Başqa hesabla daxil ol</button>
    </div>
  )
}
