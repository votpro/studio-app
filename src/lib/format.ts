import type { BookingStatus } from '../supabase'

const DAYS = ['Bazar', 'B.e.', 'Ç.a.', 'Çərş.', 'C.a.', 'Cümə', 'Şənbə']
const DAYS_LONG = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə']
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']

export const pad = (n: number) => String(n).padStart(2, '0')
export const time = (iso: string) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}` }
export const dayShort = (d: Date) => DAYS[d.getDay()]
export const dateShort = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`
export const dateLong = (iso: string) => {
  const d = new Date(iso)
  return `${DAYS_LONG[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} · ${time(iso)}`
}
export const dateOnly = (ymd: string) => { const [y, m, d] = ymd.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}` }
export const startOfDay = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const sameDay = (a: Date, b: Date) => ymd(a) === ymd(b)

export const STATUS: Record<BookingStatus, { label: string; tone: string }> = {
  booked: { label: 'Yazılmısınız', tone: 'blue' },
  confirmed: { label: 'Təsdiqlənib', tone: 'green' },
  waitlist: { label: 'Gözləmə siyahısı', tone: 'amber' },
  cancelled: { label: 'Ləğv edilib', tone: 'gray' },
  late_cancel: { label: 'Gec ləğv edilib', tone: 'amber' },
  attended: { label: 'Gəldi', tone: 'green' },
  no_show: { label: 'Gəlmədi', tone: 'amber' },
}

export const KINDS: Record<string, string> = {
  yoga: 'Yoga', pilates_mat: 'Pilates (mat)', reformer: 'Reformer', stretching: 'Stretching',
  meditation: 'Meditasiya', other: 'Digər',
}

export const LEVELS: Record<string, string> = {
  all: 'Hər səviyyə', beginner: 'Yeni başlayanlar', intermediate: 'Orta', advanced: 'Təcrübəli',
}

/** WhatsApp və zəng üçün nömrəni 994XXXXXXXXX formatına salır */
export function intlPhone(p: string | null | undefined): string {
  let d = (p ?? '').replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0') && d.length === 10) d = '994' + d.slice(1)
  if (d.length === 9) d = '994' + d
  return d
}
export const waLink = (phone: string | null | undefined, text = '') =>
  `https://wa.me/${intlPhone(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`

export const MILESTONES = [1, 5, 10, 25, 50, 100, 150, 200, 300, 500]
export const nextMilestone = (n: number) => MILESTONES.find(m => m > n) ?? n + 100

/** Ad günü bu gündən 0..days gün sonradırmı */
export function birthdaySoon(bd: string | null | undefined, days = 6): boolean {
  if (!bd) return false
  const [, m, d] = bd.split('-').map(Number)
  const today = startOfDay(new Date())
  for (let i = 0; i <= days; i++) { const x = addDays(today, i); if (x.getMonth() + 1 === m && x.getDate() === d) return true }
  return false
}
export const isBirthdayToday = (bd: string | null | undefined) => birthdaySoon(bd, 0)
