import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, type Notification } from '../supabase'
import { useAuth } from '../auth'
import { dateLong } from '../lib/format'

export default function Notifications() {
  const { refreshUnread } = useAuth()
  const nav = useNavigate()
  const [list, setList] = useState<Notification[] | null>(null)

  const load = useCallback(async () => {
    const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(50)
    setList((data as Notification[]) ?? [])
  }, [])
  useEffect(() => { void load() }, [load])

  async function readAll() {
    await supabase.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null)
    await Promise.all([load(), refreshUnread()])
  }
  async function open(n: Notification) {
    if (!n.read_at) {
      await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', n.id)
      void refreshUnread()
    }
    if (n.link) nav(n.link); else void load()
  }

  const hasUnread = list?.some(n => !n.read_at)
  return (
    <>
      <div className="row between">
        <h1>Bildirişlər</h1>
        {hasUnread && <button className="btn link sm" onClick={readAll}>Hamısını oxunmuş et</button>}
      </div>
      {list === null && <div className="spinner" />}
      {list?.length === 0 && (
        <div className="empty">
          <p><b>Hələ bildiriş yoxdur</b></p>
          <p className="muted">Gözləmə siyahısından keçəndə, dərs ləğv olunanda və ya yeni paket əlavə ediləndə burada görəcəksiniz.</p>
        </div>
      )}
      <div className="stack">
        {list?.map(n => (
          <button key={n.id} className={`card notif ${n.read_at ? '' : 'unread'}`} onClick={() => open(n)}>
            <b>{n.title}</b>
            {n.body && <span>{n.body}</span>}
            <small className="muted">{dateLong(n.created_at)}</small>
          </button>
        ))}
      </div>
    </>
  )
}
