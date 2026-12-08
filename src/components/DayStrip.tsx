import { addDays, dateShort, dayShort, sameDay, startOfDay } from '../lib/format'
export default function DayStrip({ value, onChange, days = 14 }: { value: Date; onChange: (d: Date) => void; days?: number }) {
  const today = startOfDay(new Date())
  return (
    <div className="daystrip">
      {Array.from({ length: days }, (_, i) => addDays(today, i)).map(d => (
        <button key={d.toISOString()} className={sameDay(d, value) ? 'on' : ''} onClick={() => onChange(d)}>
          <small>{i18nDay(d, today)}</small><b>{d.getDate()}</b><small>{dateShort(d).split(' ')[1]}</small>
        </button>
      ))}
    </div>
  )
}
function i18nDay(d: Date, today: Date) {
  if (sameDay(d, today)) return 'Bu gün'
  if (sameDay(d, addDays(today, 1))) return 'Sabah'
  return dayShort(d)
}
