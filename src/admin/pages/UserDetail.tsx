import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../supabase'
import { STATUS as USER_STATUS } from '../../lib/format'

const STATUS = { ...USER_STATUS, booked: { label: 'Yazılıb', tone: 'blue' } } as typeof USER_STATUS
import type { BookingStatus } from '../../supabase'
import { ago, day, device, dt } from '../fmt'

interface Detail {
  profile: { id: string; full_name: string; email: string | null; phone: string | null; birth_date: string | null
    health_note: string | null; health_consent: boolean; privacy_accepted_at: string | null; created_at: string }
  logins: { at: string; user_agent: string | null }[]
  studios: { name: string; joined_at: string; source: string }[]
  memberships: { studio_name: string; name: string; credits_total: number | null; credits_used: number; starts_on: string; expires_on: string; amount_paid: number; payment_method: string }[]
  bookings: { title: string; studio_name: string; starts_at: string; status: BookingStatus }[]
}

export default function UserDetail() {
  const { userId } = useParams() as { userId: string }
  const [d, setD] = useState<Detail | null | undefined>(undefined)
  useEffect(() => { supabase.rpc('admin_user_detail', { p_user_id: userId }).then(({ data }) => setD((data as Detail) ?? null)) }, [userId])
  if (d === undefined) return <div className="spinner" />
  if (!d) return <><Link to="/users" className="back">‹ İstifadəçilər</Link><p className="muted">İstifadəçi tapılmadı.</p></>
  const p = d.profile
  const info: [string, string][] = [
    ['E-poçt', p.email ?? '—'], ['Telefon', p.phone ?? '—'], ['Doğum tarixi', day(p.birth_date)],
    ['Qeydiyyat', dt(p.created_at)], ['Son giriş', d.logins[0] ? `${dt(d.logins[0].at)} (${ago(d.logins[0].at)})` : 'heç vaxt'],
    ['Ümumi giriş sayı', String(d.logins.length)], ['Məxfilik razılığı', p.privacy_accepted_at ? dt(p.privacy_accepted_at) : 'yoxdur'],
    ['Sağlamlıq qeydi', p.health_note ? `${p.health_note}${p.health_consent ? '' : ' (müəllimlə paylaşmağa razılıq yoxdur)'}` : '—'],
  ]
  return (
    <>
      <Link to="/users" className="back">‹ İstifadəçilər</Link>
      <div className="row"><div className="avatar lg">{(p.full_name || '?').split(' ').map(w => w[0]).slice(0, 2).join('')}</div><h1>{p.full_name || p.email}</h1></div>
      <div className="card"><dl className="kv">{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>

      <div className="cols">
        <section>
          <h2>Girişlər</h2>
          <div className="card table-card">
            <table className="tbl"><thead><tr><th>Vaxt</th><th>Cihaz</th></tr></thead>
              <tbody>{d.logins.slice(0, 50).map((l, i) => <tr key={i}><td className="nowrap">{dt(l.at)}</td><td className="muted">{device(l.user_agent)}</td></tr>)}
                {!d.logins.length && <tr><td colSpan={2} className="muted">Hələ giriş olmayıb</td></tr>}</tbody></table>
          </div>
        </section>
        <section>
          <h2>Müəssisələr</h2>
          <div className="card stack">
            {d.studios.map((s, i) => <div key={i} className="row between"><b>{s.name}</b><span className="muted">{day(s.joined_at)} · {s.source === 'admin' ? 'admin əlavə edib' : 'özü qoşulub'}</span></div>)}
            {!d.studios.length && <span className="muted">Heç bir müəssisəyə qoşulmayıb</span>}
          </div>
          <h2>Paketlər</h2>
          <div className="card stack">
            {d.memberships.map((m, i) => (
              <div key={i}><b>{m.name}</b> <span className="muted">· {m.studio_name}</span>
                <div className="muted">{m.credits_total === null ? 'Limitsiz' : `${m.credits_total - m.credits_used} / ${m.credits_total} dərs qalıb`} · {day(m.starts_on)} – {day(m.expires_on)} · {m.amount_paid} ₼ ({m.payment_method === 'card' ? 'kart' : 'nağd'})</div></div>
            ))}
            {!d.memberships.length && <span className="muted">Paket yoxdur</span>}
          </div>
        </section>
      </div>

      <h2>Rezervasiyalar ({d.bookings.length})</h2>
      <div className="card table-card">
        <table className="tbl"><thead><tr><th>Dərs</th><th>Müəssisə</th><th>Vaxt</th><th>Status</th></tr></thead>
          <tbody>{d.bookings.slice(0, 100).map((b, i) => (
            <tr key={i}><td><b>{b.title}</b></td><td className="muted">{b.studio_name}</td><td className="nowrap">{dt(b.starts_at)}</td>
              <td><span className={`badge ${STATUS[b.status]?.tone ?? 'gray'}`}>{STATUS[b.status]?.label ?? b.status}</span></td></tr>
          ))}{!d.bookings.length && <tr><td colSpan={4} className="muted">Rezervasiya yoxdur</td></tr>}</tbody></table>
      </div>
    </>
  )
}
