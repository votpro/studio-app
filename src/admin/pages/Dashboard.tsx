import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowRight, Building2, CalendarCheck, LogIn, Users } from 'lucide-react'
import { supabase } from '../../supabase'
import { ago, device } from '../fmt'
import { Ini, PageHead, isRecent } from '../ui'

interface Overview {
  studios: number; verified: number; users: number; logins_today: number; active_7d: number; bookings_7d: number
  logins_by_day?: { day: string; n: number }[]
  recent_logins: { user_id: string; full_name: string; email: string | null; at: string; user_agent: string | null }[]
}

const WD = ['B', 'B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş']
const GREET = () => { const h = new Date().getHours(); return h < 12 ? 'Sabahınız xeyir' : h < 18 ? 'Günortanız xeyir' : 'Axşamınız xeyir' }

export default function Dashboard() {
  const [o, setO] = useState<Overview | null>(null)
  useEffect(() => { supabase.rpc('admin_overview').then(({ data }) => setO(data as Overview)) }, [])
  if (!o) return <div className="spinner" />

  const days = o.logins_by_day ?? []
  const max = Math.max(1, ...days.map(d => d.n))
  const total7 = days.reduce((a, d) => a + d.n, 0)
  const pending = o.studios - o.verified
  const kpis = [
    { l: 'Müəssisələr', v: o.studios, s: `${o.verified} təsdiqlənib`, ic: <Building2 size={17} />, c: 'violet' },
    { l: 'İstifadəçilər', v: o.users, s: 'qeydiyyatdan keçib', ic: <Users size={17} />, c: 'blue' },
    { l: 'Bu gün giriş', v: o.logins_today, s: `son 7 gündə ${total7}`, ic: <LogIn size={17} />, c: 'green' },
    { l: 'Aktiv istifadəçi', v: o.active_7d, s: 'son 7 gündə', ic: <Activity size={17} />, c: 'amber' },
    { l: 'Yeni rezervasiya', v: o.bookings_7d, s: 'son 7 gündə', ic: <CalendarCheck size={17} />, c: 'violet' },
  ]

  return (
    <>
      <PageHead title="İcmal" sub={`${GREET()}. Platformada son vəziyyət belədir.`} />
      <div className="kpis">
        {kpis.map(k => (
          <div key={k.l} className="card kpi">
            <div className="kpi-top">{k.l}<span className={`kpi-ic ${k.c}`}>{k.ic}</span></div>
            <b>{k.v}</b><small>{k.s}</small>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <section className="card panel">
          <div className="panel-h"><h2>Girişlər</h2><span>son 7 gün · cəmi {total7}</span></div>
          <div className="bars" role="img" aria-label={`Son 7 gündə ${total7} giriş`}>
            {days.map((d, i) => {
              const [y, m, dd] = d.day.split('-').map(Number)
              return (
                <div key={d.day} className={`vbar ${i === days.length - 1 ? 'today' : ''}`}>
                  <i style={{ height: `${Math.max(3, (d.n / max) * 72)}%` }}><em>{d.n}</em></i>
                  <span>{i === days.length - 1 ? 'Bu gün' : WD[new Date(y, m - 1, dd).getDay()]}</span>
                </div>
              )
            })}
          </div>
        </section>
        <section className="card panel">
          <div className="panel-h"><h2>Müəssisələr</h2><Link to="/studios" className="muted row" style={{ gap: 4 }}>Hamısı <ArrowRight size={14} /></Link></div>
          <b style={{ fontSize: 28, letterSpacing: '-.03em' }}>{o.studios ? Math.round((o.verified / o.studios) * 100) : 0}%</b>
          <span className="muted"> təsdiqlənib</span>
          <div className="meter"><i style={{ width: `${o.studios ? (o.verified / o.studios) * 100 : 0}%` }} /></div>
          <div className="legend">
            <div><span className="dot green" />Təsdiqlənib<b>{o.verified}</b></div>
            <div><span className="dot amber" />Təsdiq gözləyir<b>{pending}</b></div>
          </div>
        </section>
      </div>

      <section className="card table-card">
        <div className="table-head"><h2>Son girişlər</h2><Link to="/users" className="muted row" style={{ gap: 4 }}>Bütün istifadəçilər <ArrowRight size={14} /></Link></div>
        <div className="table-scroll">
          <table className="tbl">
            <thead><tr><th>İstifadəçi</th><th>Vaxt</th><th>Cihaz</th></tr></thead>
            <tbody>
              {o.recent_logins.map((r, i) => (
                <tr key={i}>
                  <td><Link to={`/users/${r.user_id}`} className="who"><Ini name={r.full_name || r.email || '?'} /><span><b>{r.full_name || r.email}</b><small>{r.email}</small></span></Link></td>
                  <td className="nowrap"><span className="when">{isRecent(r.at) && <span className="dot live" />}{ago(r.at)}</span></td>
                  <td className="nowrap"><span className="chip">{device(r.user_agent)}</span></td>
                </tr>
              ))}
              {!o.recent_logins.length && <tr><td colSpan={3} className="empty">Hələ giriş yoxdur</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
