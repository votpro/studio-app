import { useState, type FormEvent } from 'react'
import { House, CalendarDays, Bell, SlidersHorizontal, UserRound } from 'lucide-react'
const TAB = { size: 22, strokeWidth: 1.7 }
import { Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import { configured, supabase, errText } from './supabase'
import Login from './pages/Login'
import Studios from './pages/Studios'
import Schedule from './pages/Schedule'
import Home from './pages/Home'
import Onboarding from './pages/Onboarding'
import AdminHome from './pages/AdminHome'
import StudioAdmin from './pages/StudioAdmin'
import Roster from './pages/Roster'
import Notifications from './pages/Notifications'
import ProfilePage from './pages/Profile'
import Privacy from './pages/Privacy'
import { notify } from './components/Dialog'
import { useNavigate } from 'react-router-dom'

export default function App() {
  const { session, loading, staff, myStudios, unread, recovery } = useAuth()
  const [skipped, setSkipped] = useState(false)

  if (!configured) {
    return (
      <div className="page center">
        <div className="card">
          <h2>Supabase qoşulmayıb</h2>
          <p>Layihə qovluğunda <code>.env</code> faylı yaradın və <code>VITE_SUPABASE_URL</code>,{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> dəyərlərini yazın (bax: <code>.env.example</code>).</p>
        </div>
      </div>
    )
  }
  if (loading) return <div className="page center"><div className="spinner" /></div>
  if (!session) return <Login />
  if (recovery) return <SetPassword />
  // Qeydiyyatdan sonra əvvəlcə salon seçilir, ana səhifə sonra gəlir
  if (!myStudios.length && !staff.length && !skipped) return <Onboarding onSkip={() => setSkipped(true)} />

  return (
    <div className="shell">
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/s/:studioId" element={<Schedule />} />
          <Route path="/studios" element={<Studios />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/me" element={<Navigate to="/" replace />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/admin/:studioId" element={<StudioAdmin />} />
          <Route path="/admin/:studioId/class/:classId" element={<Roster />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <nav className="tabbar" aria-label="Əsas menyu">
        <NavLink to="/" end><span><House {...TAB} /></span>Ana səhifə</NavLink>
        <NavLink to="/schedule"><span><CalendarDays {...TAB} /></span>Cədvəl</NavLink>
        <NavLink to="/notifications"><span className="bell"><Bell {...TAB} />{unread > 0 && <i className="dot">{unread > 9 ? '9+' : unread}</i>}</span>Bildirişlər</NavLink>
        {staff.length > 0 && <NavLink to="/admin"><span><SlidersHorizontal {...TAB} /></span>İdarə</NavLink>}
        <NavLink to="/profile"><span><UserRound {...TAB} /></span>Profil</NavLink>
      </nav>
    </div>
  )
}

function SetPassword() {
  const { clearRecovery } = useAuth()
  const [pw, setPw] = useState('')
  async function save(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: pw })
    if (error) return notify(errText(error))
    await notify('Şifrəniz yeniləndi.')
    clearRecovery()
  }
  return (
    <div className="page center">
      <form className="card stack" onSubmit={save}>
        <b>Yeni şifrə təyin edin</b>
        <label>Yeni şifrə<input id="new-pass" type="password" minLength={6} required value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" /></label>
        <button className="btn primary">Yadda saxla</button>
      </form>
    </div>
  )
}

function JoinPage() {
  const nav = useNavigate()
  const { myStudios } = useAuth()
  const [n] = useState(myStudios.length)
  // Qoşulduqdan sonra ana səhifəyə qayıt
  if (myStudios.length > n) return <Navigate to="/" replace />
  return <Onboarding onSkip={() => nav('/')} />
}
