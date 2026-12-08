import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase, type Studio } from '../supabase'
import { useAuth } from '../auth'

export default function Studios() {
  const { staff, myStudios } = useAuth()
  const [studios, setStudios] = useState<Studio[] | null>(null)
  const [q, setQ] = useState('')
  useEffect(() => {
    supabase.from('studios').select('*').order('name').then(({ data }) => setStudios((data as Studio[]) ?? []))
  }, [])
  // Müştərilərə yalnız platformanın təsdiqlədiyi studiyalar görünür (işçi öz studiyasını həmişə görür)
  const list = (studios ?? [])
    .filter(s => s.is_verified || staff.some(x => x.studio_id === s.id))
    .filter(s => s.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <Link to="/" className="back">‹ Ana səhifə</Link>
      <h1>Salonlar</h1>
      <input id="studio-search" className="search" placeholder="Salon axtar..." value={q} onChange={e => setQ(e.target.value)} />
      {studios === null && <div className="spinner" />}
      {studios && list.length === 0 && <p className="muted">Hələ studiya yoxdur. Studiya sahibisinizsə, "İdarə" bölməsindən yaradın.</p>}
      <div className="stack">
        {list.map(s => (
          <Link key={s.id} to={`/s/${s.id}`} className="card row link-card">
            <div className="avatar">{s.name.slice(0, 1).toUpperCase()}</div>
            <div className="grow">
              <b>{s.name}</b>{s.is_verified && <span className="verified" title="Platforma tərəfindən təsdiqlənib"><Check size={11} strokeWidth={3} /></span>}
              {s.address && <div className="muted">{s.address}</div>}
            </div>
            {myStudios.some(m => m.studio_id === s.id) && <span className="tag vip">Mənim salonum</span>}
            <span className="chev">›</span>
          </Link>
        ))}
      </div>
    </>
  )
}
