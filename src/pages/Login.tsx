import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, errText, DEMO } from '../supabase'
import { PrivacyText } from './Privacy'

type Mode = 'in' | 'up' | 'forgot'

export default function Login() {
  const [mode, setMode] = useState<Mode>('in')
  const nav = useNavigate()
  // Hər girişdən sonra ana səhifədən başla
  useEffect(() => { nav('/', { replace: true }) }, [nav])
  const [email, setEmail] = useState(DEMO ? 'aysel@demo.az' : '')
  const [password, setPassword] = useState(DEMO ? 'demo1234' : '')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [studioId, setStudioId] = useState('')
  const [studios, setStudios] = useState<{ id: string; name: string; address: string | null }[]>([])
  const [phone, setPhone] = useState('+994')
  const [consent, setConsent] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (mode !== 'up' || studios.length) return
    supabase.from('studios').select('id, name, address').eq('is_verified', true).order('name')
      .then(({ data }) => setStudios((data as never) ?? []))
  }, [mode, studios.length])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg(null)
    try {
      if (mode === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else if (mode === 'up') {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { data: {
            full_name: `${firstName.trim()} ${lastName.trim()}`.trim(), phone: phone.trim(),
            studio_id: studioId || null, privacy_accepted: consent ? 'true' : 'false',
          } },
        })
        if (error) throw error
        if (!data.session) setMsg({ ok: true, text: 'Təsdiq linki e-poçtunuza göndərildi. Linkə klikləyib daxil olun.' })
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
        if (error) throw error
        setMsg({ ok: true, text: 'Şifrəni yeniləmək üçün link e-poçtunuza göndərildi.' })
      }
    } catch (err) {
      const t = errText(err)
      setMsg({ ok: false, text: t === 'Invalid login credentials' ? 'E-poçt və ya şifrə yanlışdır' : t })
    } finally { setBusy(false) }
  }

  if (showPrivacy) {
    return (
      <div className="page">
        <button className="btn link back" onClick={() => setShowPrivacy(false)}>‹ Geri</button>
        <PrivacyText />
      </div>
    )
  }

  return (
    <div className="page center login">
      <div className="brand"><span className="logo-mark" aria-hidden="true" /><h1>Studio</h1><p>Yoga və pilates dərslərinə bir toxunuşla yazıl</p></div>
      {DEMO && (
        <div className="note demo">Bu, demo versiyadır. Məlumatlar nümunədir və yalnız sizin brauzerinizdə saxlanılır.
          "Daxil ol" düyməsini basın: siz həm müştəri (Aysel), həm də "Lotus Yoga Studio"-nun sahibisiniz.</div>
      )}
      <form className="card stack" onSubmit={submit}>
        {mode !== 'forgot' ? (
          <div className="seg">
            <button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => { setMode('in'); setMsg(null) }}>Giriş</button>
            <button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => { setMode('up'); setMsg(null) }}>Qeydiyyat</button>
          </div>
        ) : <b>Şifrəni bərpa et</b>}
        {mode === 'up' && (
          <>
            <div className="grid2">
              <label>Ad<input id="su-first" required value={firstName} onChange={e => setFirstName(e.target.value)} autoComplete="given-name" /></label>
              <label>Soyad<input id="su-last" required value={lastName} onChange={e => setLastName(e.target.value)} autoComplete="family-name" /></label>
            </div>
            <label>Hansı salona gedirsiniz?
              <select id="su-studio" value={studioId} onChange={e => setStudioId(e.target.value)}>
                <option value="">— Seçin —</option>
                {studios.map(s => <option key={s.id} value={s.id}>{s.name}{s.address ? ` · ${s.address}` : ''}</option>)}
                <option value="">Siyahıda yoxdur / admin məni əlavə edəcək</option>
              </select>
              <small className="muted">Seçməsəniz, salonunuzun admini sizi telefon nömrənizlə əlavə edə bilər.</small>
            </label>
            <label>Telefon<input id="su-phone" required type="tel" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" placeholder="+994 50 123 45 67" /></label>
          </>
        )}
        <label>E-poçt<input id="li-email" required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
        {mode !== 'forgot' && (
          <label>Şifrə<input id="li-pass" required type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)}
            autoComplete={mode === 'in' ? 'current-password' : 'new-password'} /></label>
        )}
        {mode === 'up' && (
          <label className="check">
            <input id="su-consent" type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} />
            <span><button type="button" className="inline-link" onClick={() => setShowPrivacy(true)}>Məxfilik siyasəti</button> ilə tanış oldum, məlumatlarımın studiya ilə paylaşılmasına razıyam</span>
          </label>
        )}
        {msg && <div className={msg.ok ? 'note ok' : 'note err'}>{msg.text}</div>}
        <button className="btn primary" disabled={busy}>
          {busy ? '...' : mode === 'in' ? 'Daxil ol' : mode === 'up' ? 'Hesab yarat' : 'Link göndər'}
        </button>
        {mode === 'in' && <button type="button" className="btn link sm" onClick={() => { setMode('forgot'); setMsg(null) }}>Şifrəni unutmusunuz?</button>}
        {mode === 'forgot' && <button type="button" className="btn link sm" onClick={() => { setMode('in'); setMsg(null) }}>‹ Girişə qayıt</button>}
      </form>
    </div>
  )
}
