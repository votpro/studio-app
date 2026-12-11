import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../supabase'
import { ago, device } from '../fmt'

interface Overview {
  studios: number; verified: number; users: number; logins_today: number; active_7d: number; bookings_7d: number
  recent_logins: { user_id: string; full_name: string; email: string | null; at: string; user_agent: string | null }[]
}

export default function Dashboard() {
  const [o, setO] = useState<Overview | null>(null)
  useEffect(() => { supabase.rpc('admin_overview').then(({ data }) => setO(data as Overview)) }, [])
  if (!o) return <div className="spinner" />
  const tiles: [string, number, string?][] = [
    ['Müəssisə', o.studios, `${o.verified} təsdiqlənib`], ['İstifadəçi', o.users],
    ['Bu gün giriş', o.logins_today], ['Son 7 gündə aktiv', o.active_7d], ['7 gündə rezerv', o.bookings_7d],
  ]
  return (
    <>
      <h1>İcmal</h1>
      <div className="tiles">
        {tiles.map(([l, v, s]) => <div key={l} className="card tile"><span className="muted">{l}</span><b>{v}</b>{s && <small className="muted">{s}</small>}</div>)}
      </div>
      <h2>Son girişlər</h2>
      <div className="card table-card">
        <table className="tbl">
          <thead><tr><th>İstifadəçi</th><th>Vaxt</th><th>Cihaz</th></tr></thead>
          <tbody>
            {o.recent_logins.map((r, i) => (
              <tr key={i}>
                <td><Link to={`/users/${r.user_id}`}><b>{r.full_name || r.email}</b></Link><div className="muted">{r.email}</div></td>
                <td className="nowrap">{ago(r.at)}</td>
                <td className="nowrap muted">{device(r.user_agent)}</td>
              </tr>
            ))}
            {!o.recent_logins.length && <tr><td colSpan={3} className="muted">Hələ giriş yoxdur</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
