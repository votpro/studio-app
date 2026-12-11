import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../supabase'
import { ago, day } from '../fmt'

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
      <h1>İstifadəçilər {rows && <small className="muted">· {rows.length}</small>}</h1>
      <input className="search" placeholder="Ad, e-poçt və ya telefonla axtar" value={q} onChange={e => setQ(e.target.value)} />
      {rows === null ? <div className="spinner" /> : (
        <div className="card table-card">
          <table className="tbl">
            <thead><tr><th>İstifadəçi</th><th>Müəssisə</th><th>Son giriş</th><th className="num">Giriş sayı</th><th>Qeydiyyat</th></tr></thead>
            <tbody>
              {rows.map(u => (
                <tr key={u.id}>
                  <td><Link to={`/users/${u.id}`}><b>{u.full_name || '—'}</b></Link><div className="muted">{u.email}{u.phone ? ` · ${u.phone}` : ''}</div></td>
                  <td className="muted">{u.studios || '—'}</td>
                  <td className="nowrap">{ago(u.last_login)}</td>
                  <td className="num">{u.login_count}</td>
                  <td className="nowrap muted">{day(u.created_at)}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={5} className="muted">Heç kim tapılmadı</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
