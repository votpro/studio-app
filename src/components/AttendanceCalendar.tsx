import { useMemo, useState } from 'react'
import { pad } from '../lib/format'

const MONTHS_FULL = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr']
const WD = ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B']

/** Ay təqvimi: gəldiyi günlər rənglənir. dates = gəliş anları (ISO) */
export default function AttendanceCalendar({ dates }: { dates: string[] }) {
  const [offset, setOffset] = useState(0)
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + offset)
  const y = base.getFullYear(), m = base.getMonth()
  const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const visits = useMemo(() => {
    const map = new Map<string, number>()
    dates.forEach(iso => { const k = key(new Date(iso)); map.set(k, (map.get(k) ?? 0) + 1) })
    return map
  }, [dates])
  const days = new Date(y, m + 1, 0).getDate()
  const lead = (new Date(y, m, 1).getDay() + 6) % 7 // həftə bazar ertəsindən başlayır
  const today = key(new Date())
  const monthCount = Array.from({ length: days }, (_, i) => visits.has(key(new Date(y, m, i + 1)))).filter(Boolean).length

  return (
    <div className="card cal">
      <div className="row between">
        <button className="btn link sm" onClick={() => setOffset(offset - 1)} aria-label="Əvvəlki ay">‹</button>
        <div className="cal-title"><b>{MONTHS_FULL[m]} {y}</b><small className="muted">{monthCount} gün gəlmisiniz</small></div>
        <button className="btn link sm" onClick={() => setOffset(offset + 1)} disabled={offset >= 0} aria-label="Növbəti ay">›</button>
      </div>
      <div className="cal-grid">
        {WD.map(w => <span key={w} className="cal-wd">{w}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const k = key(new Date(y, m, i + 1))
          const n = visits.get(k) ?? 0
          return (
            <span key={k} className={`cal-day ${n ? 'on' : ''} ${k === today ? 'today' : ''}`} title={n ? `${n} dərs` : undefined}>
              {i + 1}{n > 1 && <i>{n}</i>}
            </span>
          )
        })}
      </div>
    </div>
  )
}
