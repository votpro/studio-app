import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { Building2, LayoutDashboard, LogOut, Users } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { configured, DEMO, errText, supabase } from '../supabase'
import Dashboard from './pages/Dashboard'
import Studios from './pages/Studios'
import UsersPage from './pages/Users'
import UserDetail from './pages/UserDetail'
import StudioAdmin from './pages/StudioAdmin'
import Roster from './pages/Roster'

const IC = { size: 20, strokeWidth: 1.8 }

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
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
        <div className="side-brand"><span className="logo-mark" aria-hidden="true" /><b>Studio</b><small>Admin</small></div>
        <nav>
          <NavLink to="/" end><LayoutDashboard {...IC} />İcmal</NavLink>
          <NavLink to="/studios"><Building2 {...IC} />Müəssisələr</NavLink>
          <NavLink to="/users"><Users {...IC} />İstifadəçilər</NavLink>
        </nav>
        <button className="side-out" onClick={() => supabase.auth.signOut()}><LogOut {...IC} />Çıxış</button>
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
    <div className="page center login">
      <div className="brand"><span className="logo-mark" aria-hidden="true" /><h1>Admin paneli</h1><p>Yalnız platforma adminləri üçün</p></div>
            <form className="card stack" onSubmit={submit}>
        <label>E-poçt<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
        <label>Şifrə<input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></label>
        {err && <div className="note err">{err}</div>}
        <button className="btn primary" disabled={busy}>{busy ? '...' : 'Daxil ol'}</button>
      </form>
    </div>
  )
}
