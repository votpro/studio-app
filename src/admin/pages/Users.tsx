import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { supabase } from '../../supabase'
import { ago, day } from '../fmt'
import { Ini, PageHead, isRecent } from '../ui'

interface U { id: string; full_name: string; email: string | null; phone: string | null; created_at: string; last_login: string | null; login_count: number; studios: string | null }

export default function UsersPage() {
  const [q, setQ] = useState('')
  const [rows, setRows] = useState<U[] | null>(null)
  useEffect(() => {
    const t = setTimeout(() => {
      supabase.rpc('admin_users', { p_query: q.trim() }).then(({ data }) => setRows((data as U[]) ?? []))
    }, 200)
    return () => clearTimeout(t)
  }, [q])
  return (
    <>
      <PageHead title="İstifadəçilər" sub="Qeydiyyatdan keçən hər kəs, onların girişləri və müəssisələri." />
      <section className="card table-card">
        <div className="table-head">
          <div className="search-box"><Search size={16} /><input placeholder="Ad, e-poçt və ya telefon" value={q} onChange={e => setQ(e.target.value)} aria-label="Axtar" /></div>
          {rows && <span className="muted">{rows.length} nəfər</span>}
        </div>
        {rows === null ? <div style={{ padding: 30 }}><div className="spinner" /></div> : (
          <div className="table-scroll">
            <table className="tbl">
              <thead><tr><th>İstifadəçi</th><th className="hide-sm">Müəssisə</th><th>Son giriş</th><th className="num">Girişlər</th><th className="hide-sm">Qeydiyyat</th></tr></thead>
              <tbody>
                {rows.map(u => (
                  <tr key={u.id}>
                    <td><Link to={`/users/${u.id}`} className="who"><Ini name={u.full_name || u.email || '?'} /><span><b>{u.full_name || '—'}</b><small>{u.email}{u.phone ? ` · ${u.phone}` : ''}</small></span></Link></td>
                    <td className="hide-sm">{u.studios ? <div className="chips">{u.studios.split(', ').map(s => <span key={s} className="chip">{s}</span>)}</div> : <span className="muted">—</span>}</td>
                    <td className="nowrap"><span className="when">{isRecent(u.last_login) && <span className="dot live" />}{ago(u.last_login)}</span></td>
                    <td className="num"><b>{u.login_count}</b></td>
                    <td className="nowrap muted hide-sm">{day(u.created_at)}</td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={5} className="empty">Heç kim tapılmadı</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
