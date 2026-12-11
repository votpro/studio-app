import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { Activity, Building2, LayoutDashboard, LockKeyhole, LogOut, ShieldCheck, Sparkles, Users } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { configured, DEMO, errText, supabase } from '../supabase'
import Dashboard from './pages/Dashboard'
import Studios from './pages/Studios'
import UsersPage from './pages/Users'
import UserDetail from './pages/UserDetail'
import StudioAdmin from './pages/StudioAdmin'
import Roster from './pages/Roster'
import { Ini } from './ui'

const IC = { size: 18, strokeWidth: 1.9 }

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const me = session?.user.email ?? 'Admin'
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const check = async (s: Session | null) => {
      setSession(s)
      if (!s) { setIsAdmin(null); setLoading(false); return }
      const { data } = await supabase.rpc('admin_whoami')
      setIsAdmin(data === true)
      setLoading(false)
    }
    supabase.auth.getSession().then(({ data }) => void check(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === 'SIGNED_IN' || e === 'SIGNED_OUT') setTimeout(() => { setLoading(true); void check(s) }, 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  if (!configured) return <div className="page center"><div className="card">Supabase qoşulmayıb.</div></div>
  if (loading) return <div className="page center"><div className="spinner" /></div>
  if (!session) return <AdminLogin />
  if (!isAdmin) {
    return (
      <div className="page center">
        <div className="card stack">
          <b>Bu hesabın admin icazəsi yoxdur</b>
          <p className="muted">Admin paneli yalnız platforma adminləri üçündür.</p>
          <button className="btn primary" onClick={() => supabase.auth.signOut()}>Başqa hesabla daxil ol</button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin">
      <aside className="side">
        <div className="side-brand"><span className="side-logo"><Sparkles size={17} /></span><div><b>Studio</b><span>İdarəetmə paneli</span></div></div>
        <div className="side-label">Menyu</div>
        <nav>
          <NavLink to="/" end><LayoutDashboard {...IC} />İcmal</NavLink>
          <NavLink to="/studios"><Building2 {...IC} />Müəssisələr</NavLink>
          <NavLink to="/users"><Users {...IC} />İstifadəçilər</NavLink>
        </nav>
        <div className="side-foot">
          <div className="side-me"><Ini name={me} /><div style={{ minWidth: 0 }}><b>Administrator</b><span>{me}</span></div></div>
          <button className="side-out" onClick={() => supabase.auth.signOut()}><LogOut {...IC} />Çıxış</button>
        </div>
      </aside>
      <main className="admin-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/studios" element={<Studios />} />
          <Route path="/studios/:studioId" element={<div className="page"><StudioAdmin /></div>} />
          <Route path="/studios/:studioId/class/:classId" element={<div className="page"><Roster /></div>} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/users/:userId" element={<UserDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

function AdminLogin() {
  const [email, setEmail] = useState(DEMO ? 'admin@demo.az' : '')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setErr(errText(error) === 'Invalid login credentials' ? 'E-poçt və ya şifrə yanlışdır' : errText(error))
  }
  return (
    <div className="alogin">
      <aside className="alogin-art">
        <div className="side-brand" style={{ padding: 0 }}><span className="side-logo"><Sparkles size={17} /></span><div><b>Studio</b><span style={{ color: '#b9bdd3' }}>İdarəetmə paneli</span></div></div>
        <div>
          <h2>Bütün müəssisələr və istifadəçilər bir yerdə.</h2>
          <p>Studiyaları idarə edin, yeni müəssisə əlavə edin, istifadəçilərin aktivliyini izləyin.</p>
          <ul>
            <li><Building2 size={17} />Müəssisələrin məlumatı və təsdiqi</li>
            <li><Activity size={17} />Giriş vaxtları və cihazlar</li>
            <li><ShieldCheck size={17} />Yalnız adminlər üçün qapalı bölmə</li>
          </ul>
        </div>
        <small className="art-foot" style={{ color: '#7f849c' }}>© {new Date().getFullYear()} Studio</small>
      </aside>
      <div className="alogin-form">
        <form onSubmit={submit}>
          <div><h1>Admin girişi</h1></div>
          <p className="lead">Davam etmək üçün admin hesabınızla daxil olun.</p>
          <label>E-poçt<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
          <label>Şifrə<input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" autoFocus={!!email} /></label>
          {err && <div className="note err">{err}</div>}
          <button className="btn primary" disabled={busy}>{busy ? 'Yoxlanılır…' : 'Daxil ol'}</button>
          <div className="secure"><LockKeyhole size={13} />Qorunan bölmə · girişlər qeydə alınır</div>
        </form>
      </div>
    </div>
  )
}
