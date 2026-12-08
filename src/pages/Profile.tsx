import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase, errText, DEMO } from '../supabase'
import { useAuth } from '../auth'
import { ask, notify } from '../components/Dialog'

export default function ProfilePage() {
  const { profile, staff, myStudios, refresh } = useAuth()
  const [f, setF] = useState({ full_name: '', phone: '', birth_date: '', health_note: '', health_consent: false })
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (profile) setF({
      full_name: profile.full_name ?? '', phone: profile.phone ?? '', birth_date: profile.birth_date ?? '',
      health_note: profile.health_note ?? '', health_consent: Boolean(profile.health_consent),
    })
  }, [profile])

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    const { error } = await supabase.from('profiles').update({
      full_name: f.full_name.trim(), phone: f.phone.trim() || null, birth_date: f.birth_date || null,
      health_note: f.health_note.trim() || null, health_consent: f.health_consent,
    }).eq('id', profile!.id)
    setBusy(false)
    if (error) return notify(errText(error))
    await refresh()
    void notify('Profil yadda saxlanıldı.')
  }
  async function changePw(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: pw })
    if (error) return notify(errText(error))
    setPw(''); void notify('Şifrə dəyişdirildi.')
  }

  return (
    <>
      <h1>Profil</h1>
      <form className="card stack" onSubmit={save}>
        <label>Ad, soyad<input id="pf-name" required value={f.full_name} onChange={e => setF({ ...f, full_name: e.target.value })} /></label>
        <div className="grid2">
          <label>Telefon<input id="pf-phone" type="tel" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="+994 50 123 45 67" /></label>
          <label>Doğum tarixi<input id="pf-bd" type="date" value={f.birth_date} onChange={e => setF({ ...f, birth_date: e.target.value })} /></label>
        </div>
        <small className="muted">Doğum gününüzdə studiya sizi təbrik edə bilsin deyə. İstəyə bağlıdır.</small>
        <label>Sağlamlıq və ya zədə qeydi
          <textarea id="pf-health" rows={3} value={f.health_note} onChange={e => setF({ ...f, health_note: e.target.value })}
            placeholder="məs. bel yırtığı, diz əməliyyatı, hamiləlik 2-ci trimestr" /></label>
        <label className="check">
          <input id="pf-consent" type="checkbox" checked={f.health_consent} onChange={e => setF({ ...f, health_consent: e.target.checked })} />
          <span>Dərsimin müəllimi bu qeydi görsün (məşqi mənə uyğunlaşdırmaq üçün)</span>
        </label>
        <button className="btn primary" disabled={busy}>Yadda saxla</button>
      </form>

      <h2>Salonlarım</h2>
      <div className="card stack">
        {myStudios.length === 0 && <span className="muted">Hələ salon seçməmisiniz.</span>}
        {myStudios.map(m => (
          <div key={m.studio_id} className="row between">
            <div><b>{m.studios.name}</b><div className="muted">{m.studios.address}</div></div>
            <button className="btn link sm" onClick={async () => {
              if (!(await ask(`${m.studios.name} salonundan çıxmaq istəyirsiniz? Gəliş tarixçəniz və paketləriniz silinməyəcək.`))) return
              const { error } = await supabase.rpc('leave_studio', { p_studio_id: m.studio_id })
              if (error) return notify(errText(error))
              await refresh()
            }}>Çıx</button>
          </div>
        ))}
        <Link to="/join" className="btn ghost">+ Başqa salona qoşul</Link>
      </div>

      <h2>Şifrəni dəyiş</h2>
      <form className="card stack" onSubmit={changePw}>
        <label>Yeni şifrə<input id="pf-pass" type="password" minLength={6} required value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" /></label>
        <button className="btn ghost">Dəyiş</button>
      </form>

      <h2>Digər</h2>
      <div className="card stack">
        <Link to="/admin" className="row between">
          <span>{staff.length ? 'Studiya idarə paneli' : 'Studiya sahibisiniz? Studiyanızı əlavə edin'}</span><span className="chev">›</span>
        </Link>
        <Link to="/privacy" className="row between"><span>Məxfilik siyasəti</span><span className="chev">›</span></Link>
        {DEMO && (
          <button className="btn link left-btn" onClick={async () => {
            if (!(await ask('Demo məlumatları ilkin vəziyyətə qaytarılsın?'))) return
            const m = await import('../demo'); m.resetDemo(); window.location.reload()
          }}>Demonu sıfırla</button>
        )}
        <button className="btn link left-btn danger-text" onClick={() => supabase.auth.signOut()}>Çıxış</button>
      </div>
    </>
  )
}
