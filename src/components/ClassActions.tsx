import { ask, notify } from './Dialog'
import { Check, MapPin } from 'lucide-react'
import { useState } from 'react'
import { supabase, errText, type BookingStatus } from '../supabase'
import { STATUS } from '../lib/format'

interface Props {
  classId: string
  bookingId: string | null
  status: BookingStatus | null
  startsAt: string
  cutoffHours: number
  hasSpot: boolean
  cancelled: boolean
  promoted?: boolean
  durationMin?: number
  selfCheckin?: boolean
  onDone: (message?: string) => void
}

export default function ClassActions({ classId, bookingId, status, startsAt, cutoffHours, hasSpot, cancelled, promoted, durationMin = 60, selfCheckin = true, onDone }: Props) {
  const [busy, setBusy] = useState(false)
  const startMs = new Date(startsAt).getTime()
  const started = startMs <= Date.now()
  // "Studiyadayam": dərsdən 30 dəq əvvəl dərs bitənədək
  const checkinOpen = selfCheckin && Date.now() >= startMs - 30 * 60_000 && Date.now() <= startMs + durationMin * 60_000
  // Gözləmə siyahısından avtomatik keçənə gec ləğv cəzası tətbiq olunmur
  const lateWindow = !promoted && new Date(startsAt).getTime() - cutoffHours * 3600_000 < Date.now()

  async function run(fn: () => PromiseLike<{ data: unknown; error: unknown }>, ok: (d: unknown) => string) {
    setBusy(true)
    const { data, error } = await fn()
    setBusy(false)
    if (error) { notify(errText(error)); return }
    onDone(ok(data))
  }

  const book = () => run(() => supabase.rpc('book_class', { p_class_id: classId }),
    d => d === 'waitlist' ? 'Gözləmə siyahısına əlavə olundunuz. Yer boşalsa avtomatik keçəcəksiniz.' : 'Yazıldınız! Dərsdən əvvəl "Gəlirəm" düyməsini basmağı unutmayın.')
  const confirm = () => run(() => supabase.rpc('confirm_booking', { p_booking_id: bookingId }), () => 'Təşəkkürlər! Gəlişiniz təsdiqləndi.')
  const cancel = async () => {
    const warn = status === 'waitlist'
      ? 'Gözləmə siyahısından çıxmaq istəyirsiniz?'
      : lateWindow
        ? `Dərsə ${cutoffHours} saatdan az qalıb. İndi ləğv etsəniz dərs paketinizdən SİLİNƏCƏK. Davam edək?`
        : 'Ləğv etmək istəyirsiniz? Dərs paketinizə geri qaytarılacaq.'
    if (!(await ask(warn, lateWindow && status !== 'waitlist'))) return
    void run(() => supabase.rpc('cancel_booking', { p_booking_id: bookingId }),
      d => d === 'late_cancel' ? 'Ləğv edildi (gec ləğv — dərs qaytarılmadı).' : 'Ləğv edildi.')
  }

  const checkIn = () => run(() => supabase.rpc('self_check_in', { p_booking_id: bookingId }), () => 'Xoş gəldiniz! Gəlişiniz qeyd olundu')

  if (cancelled) return <span className="badge gray">Dərs ləğv edilib</span>
  if (checkinOpen && (status === 'booked' || status === 'confirmed')) {
    return (
      <div className="actions">
        <button className="btn primary checkin" disabled={busy} onClick={checkIn}><MapPin size={18} strokeWidth={1.8} /> Studiyadayam</button>
      </div>
    )
  }
  const active = status && ['booked', 'confirmed', 'waitlist'].includes(status)

  if (started) return status ? <span className={`badge ${STATUS[status].tone}`}>{STATUS[status].label}</span> : null

  if (!active) {
    return (
      <button className={`btn ${hasSpot ? 'primary' : 'ghost'}`} disabled={busy} onClick={book}>
        {hasSpot ? 'Yazıl' : 'Gözləmə siyahısı'}
      </button>
    )
  }
  return (
    <div className="actions">
      <span className={`badge ${STATUS[status].tone}`}>{STATUS[status].label}</span>
      {status === 'booked' && <button className="btn primary sm" disabled={busy} onClick={confirm}><Check size={15} strokeWidth={2} /> Gəlirəm</button>}
      <button className="btn link sm" disabled={busy} onClick={cancel}>{status === 'waitlist' ? 'Çıx' : 'Ləğv et'}</button>
    </div>
  )
}
