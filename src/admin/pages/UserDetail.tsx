import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Clock, Mail, Phone } from 'lucide-react'
import { supabase, type BookingStatus } from '../../supabase'
import { STATUS as USER_STATUS } from '../../lib/format'
import { ago, day, device, dt } from '../fmt'
import { Ini, PageHead, isRecent } from '../ui'

const STATUS = { ...USER_STATUS, booked: { label: 'Yazılıb', tone: 'blue' } } as typeof USER_STATUS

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
  if (!d) return <PageHead crumbs={[['İstifadəçilər', '/users']]} title="İstifadəçi tapılmadı" />
  const p = d.profile
  const name = p.full_name || p.email || '—'
  const last = d.logins[0]?.at
  const info: [string, string][] = [
    ['Doğum tarixi', day(p.birth_date)], ['Qeydiyyat', dt(p.created_at)],
    ['Son giriş', last ? dt(last) : 'heç vaxt'], ['Son cihaz', device(d.logins[0]?.user_agent)],
    ['Məxfilik razılığı', p.privacy_accepted_at ? dt(p.privacy_accepted_at) : 'verilməyib'],
    ['Sağlamlıq qeydi', p.health_note ? `${p.health_note}${p.health_consent ? '' : ' (müəllimlə paylaşmağa razılıq yoxdur)'}` : '—'],
  ]
  return (
    <>
      <PageHead crumbs={[['İstifadəçilər', '/users'], [name]]} title="İstifadəçi profili" />
      <section className="card profile-head">
        <Ini name={name} size="lg" />
        <div>
          <h1>{name}</h1>
          <div className="meta">
            {p.email && <span><Mail size={14} />{p.email}</span>}
            {p.phone && <span><Phone size={14} />{p.phone}</span>}
            <span>{isRecent(last) ? <span className="dot live" /> : <Clock size={14} />}{last ? `Son giriş ${ago(last)}` : 'Heç daxil olmayıb'}</span>
          </div>
        </div>
        <div className="stats">
          <div><b>{d.logins.length}</b><span>giriş</span></div>
          <div><b>{d.bookings.length}</b><span>rezervasiya</span></div>
          <div><b>{d.studios.length}</b><span>müəssisə</span></div>
        </div>
      </section>

      <div className="grid-2">
        <div className="stack-14">
          <section className="card panel"><div className="panel-h"><h2>Məlumatlar</h2></div>
            <dl className="kv">{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>

          <section className="card table-card">
            <div className="table-head"><h2>Rezervasiyalar</h2><span className="muted">{d.bookings.length}</span></div>
            <div className="table-scroll">
              <table className="tbl"><thead><tr><th>Dərs</th><th className="hide-sm">Müəssisə</th><th>Vaxt</th><th>Status</th></tr></thead>
                <tbody>{d.bookings.slice(0, 100).map((b, i) => (
                  <tr key={i}><td><b>{b.title}</b></td><td className="muted hide-sm">{b.studio_name}</td><td className="nowrap">{dt(b.starts_at)}</td>
                    <td><span className={`badge ${STATUS[b.status]?.tone ?? 'gray'}`}>{STATUS[b.status]?.label ?? b.status}</span></td></tr>
                ))}{!d.bookings.length && <tr><td colSpan={4} className="empty">Rezervasiya yoxdur</td></tr>}</tbody></table>
            </div>
          </section>
        </div>

        <div className="stack-14">
          <section className="card panel"><div className="panel-h"><h2>Müəssisələr</h2></div>
            <div className="list-rows">
              {d.studios.map((s, i) => <div key={i}><span className="who"><Ini name={s.name} square /><span><b>{s.name}</b><small>{day(s.joined_at)} · {s.source === 'admin' ? 'admin əlavə edib' : 'özü qoşulub'}</small></span></span></div>)}
              {!d.studios.length && <div className="muted">Heç bir müəssisəyə qoşulmayıb</div>}
            </div></section>

          <section className="card panel"><div className="panel-h"><h2>Paketlər</h2></div>
            <div className="list-rows">
              {d.memberships.map((m, i) => (
                <div key={i}><span><b>{m.name}</b><small className="muted" style={{ display: 'block' }}>{m.studio_name} · {day(m.starts_on)} – {day(m.expires_on)}</small></span>
                  <span style={{ textAlign: 'right' }}><b>{m.amount_paid} ₼</b><small className="muted" style={{ display: 'block' }}>{m.credits_total === null ? 'limitsiz' : `${m.credits_total - m.credits_used}/${m.credits_total} qalıb`}</small></span></div>
              ))}
              {!d.memberships.length && <div className="muted">Paket yoxdur</div>}
            </div></section>

          <section className="card table-card">
            <div className="table-head"><h2>Giriş tarixçəsi</h2><span className="muted">{d.logins.length}</span></div>
            <div className="table-scroll">
              <table className="tbl"><thead><tr><th>Vaxt</th><th>Cihaz</th></tr></thead>
                <tbody>{d.logins.slice(0, 50).map((l, i) => <tr key={i}><td className="nowrap">{dt(l.at)}</td><td><span className="chip">{device(l.user_agent)}</span></td></tr>)}
                  {!d.logins.length && <tr><td colSpan={2} className="empty">Hələ giriş olmayıb</td></tr>}</tbody></table>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
