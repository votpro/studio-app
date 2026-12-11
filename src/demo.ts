/* =====================================================================
 * DEMO REJİMİ: Supabase olmadan işləyən saxta backend.
 * supabase-js-in göndərdiyi HTTP sorğularını tutur və brauzer yaddaşında
 * saxlanan məlumatla cavab verir. Məntiq supabase/schema.sql-dəki
 * funksiyaların surətidir. Yalnız VITE_DEMO=1 ilə yığılanda istifadə olunur.
 * ===================================================================== */

type Row = Record<string, any>
type Status = 'booked' | 'confirmed' | 'waitlist' | 'cancelled' | 'late_cancel' | 'attended' | 'no_show'

const ME = 'u-me'
const KEY = 'studio-demo-db-v4'
const ADMIN = 'u-admin'
// Admin şifrəsinin SHA-256 izi (şifrənin özü kodda saxlanmır)
const ADMIN_PW_SHA256 = '07d04bf51257a07c4bad63b4f91f2b4e57a604cb87da396b1b5bd44875509ee6'
async function sha256(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
}
const HOUR = 3600_000

interface DB {
  profiles: Row[]; studios: Row[]; studio_staff: Row[]; classes: Row[]
  plans: Row[]; memberships: Row[]; bookings: Row[]
  notifications: Row[]; favorite_instructors: Row[]; studio_members: Row[]
  platform_admins: Row[]; login_events: Row[]
}

let seq = 0
const id = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`
const nowIso = () => new Date().toISOString()
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const addDaysYmd = (s: string, n: number) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)) }
const holds = (s: Status) => ['booked', 'confirmed', 'attended', 'no_show'].includes(s)

/* ------------------------------ Başlanğıc məlumat ------------------------------ */
function seed(): DB {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const at = (dayOffset: number, h: number, m = 0) => { const d = new Date(today); d.setDate(d.getDate() + dayOffset); d.setHours(h, m); return d.toISOString() }
  const t = ymd(today)

  const names = ['Günel Əliyeva', 'Rəşad Hüseynov', 'Səbinə Quliyeva', 'Tural Kərimov', 'Nigar Abbasova',
    'Elvin Rzayev', 'Ləman Həsənova', 'Fidan Nəsirova', 'Orxan Babayev', 'Aytən Cəfərova', 'Kamran İsmayılov', 'Zəhra Məmmədli']
  const bdIn = (days: number, year: number) => { const d = new Date(today); d.setDate(d.getDate() + days); return `${year}-${ymd(d).slice(5)}` }
  const profiles: Row[] = [{ id: ME, full_name: 'Aysel Məmmədova', phone: '+994505550000', email: 'aysel@demo.az', birth_date: '1994-03-14',
    health_note: null, health_consent: false, privacy_accepted_at: nowIso(), created_at: nowIso() }]
  names.forEach((n, i) => profiles.push({ id: `u${i}`, full_name: n, phone: i === 3 ? '055 100 2233' : `+99455${String(1000000 + i * 7919).slice(0, 7)}`,
    email: `musteri${i + 1}@demo.az`, birth_date: i === 0 ? bdIn(0, 1991) : i === 4 ? bdIn(3, 1988) : null,
    health_note: i === 1 ? 'Bel yırtığı (L4-L5), dərin əyilmələrdən çəkinir' : i === 6 ? 'Hamiləlik, 2-ci trimestr' : null,
    health_consent: i === 1 || i === 6, privacy_accepted_at: nowIso(), created_at: nowIso() }))

  const base = { phone: '+994125550011', instagram: '@lotus.baku', timezone: 'Asia/Baku', cancel_cutoff_hours: 12, require_confirmation: true, confirm_deadline_hours: 2, is_verified: true, self_checkin: true, created_at: nowIso() }
  const studios: Row[] = [
    { ...base, id: 's1', name: 'Lotus Yoga Studio', address: 'Bakı, Nizami küç. 42' },
    { ...base, id: 's2', name: 'Prana Pilates', address: 'Bakı, Xətai pr. 15', instagram: '@prana.pilates', require_confirmation: false },
    { ...base, id: 's3', name: 'Zen Garden Yoga', address: 'Bakı, 28 May küç. 3', cancel_cutoff_hours: 6, require_confirmation: false },
  ]
  // Bu həftə özü qeydiyyatdan keçib salonu seçən, hələ paketi olmayan iki nəfər
  profiles.push(
    { id: 'u-new1', full_name: 'Nərmin Qasımova', phone: '+994507770011', email: 'nermin@demo.az', birth_date: null, health_note: null, health_consent: false, privacy_accepted_at: nowIso(), created_at: nowIso() },
    { id: 'u-new2', full_name: 'Rauf Əhmədov', phone: '+994517770022', email: 'rauf@demo.az', birth_date: null, health_note: null, health_consent: false, privacy_accepted_at: nowIso(), created_at: nowIso() },
  )
  const daysAgo = (n: number) => new Date(Date.now() - n * 86400_000).toISOString()
  const studio_members: Row[] = [
    { studio_id: 's1', user_id: ME, source: 'self', joined_at: daysAgo(40) },
    { studio_id: 's2', user_id: ME, source: 'admin', joined_at: daysAgo(5) },
    ...names.map((_, i) => ({ studio_id: 's1', user_id: `u${i}`, source: i % 3 ? 'self' : 'admin', joined_at: daysAgo(14 + i * 9) })),
    { studio_id: 's1', user_id: 'u-new1', source: 'self', joined_at: daysAgo(1) },
    { studio_id: 's1', user_id: 'u-new2', source: 'self', joined_at: daysAgo(3) },
  ]
  const studio_staff: Row[] = [{ studio_id: 's1', user_id: 'u11', role: 'instructor' }]

  const plans: Row[] = [
    { id: 'p1', studio_id: 's1', name: '8 dərs / ay', credits: 8, valid_days: 30, price: 80, is_active: true, created_at: nowIso() },
    { id: 'p2', studio_id: 's1', name: '12 dərs / ay', credits: 12, valid_days: 30, price: 110, is_active: true, created_at: nowIso() },
    { id: 'p3', studio_id: 's1', name: 'Limitsiz ay', credits: null, valid_days: 30, price: 150, is_active: true, created_at: nowIso() },
    { id: 'p4', studio_id: 's2', name: '10 reformer dərsi', credits: 10, valid_days: 45, price: 200, is_active: true, created_at: nowIso() },
  ]

  const memberships: Row[] = []
  const mem = (user: string, studio: string, plan: Row, startOffset: number, used: number, paid?: number, method = 'cash') => {
    const starts = addDaysYmd(t, startOffset)
    const m = { id: id('m'), user_id: user, studio_id: studio, plan_id: plan.id, name: plan.name, credits_total: plan.credits,
      credits_used: used, starts_on: starts, expires_on: addDaysYmd(starts, plan.valid_days - 1), frozen_until: null,
      amount_paid: paid ?? plan.price, payment_method: method, created_by: ME, created_at: new Date(Date.now() + startOffset * 86400_000).toISOString() }
    memberships.push(m); return m
  }
  mem(ME, 's1', plans[0], -12, 0)
  mem(ME, 's2', plans[3], -5, 0, 200, 'card')
  profiles.slice(1).forEach((p, i) => mem(p.id, 's1', plans[i % 3], -(i * 2 + 1), 0, undefined, i % 2 ? 'card' : 'cash'))

  const classes: Row[] = []
  const DESC: Record<string, [string, string]> = {
    'Sabah Vinyasa': ['all', 'Nəfəslə hərəkəti birləşdirən dinamik axın. Günə enerjili başlamaq üçün. Mat studiyada var.'],
    'Reformer Pilates': ['intermediate', 'Reformer aparatında güc və çeviklik. Ən azı 4 mat dərsi keçmiş olmaq tövsiyə olunur. Sürüşməyən corab vacibdir.'],
    'Hatha Yoga': ['beginner', 'Yavaş tempdə əsas duruşlar və nəfəs. Bel və duruş problemləri olanlar üçün uyğundur.'],
    'Stretching': ['all', 'Bütün bədən üçün dərin dartılma, gün sonu rahatlama.'],
    'Reformer Başlanğıc': ['beginner', 'Reformerlə ilk tanışlıq: təhlükəsiz texnika və əsas hərəkətlər.'],
    'Pilates Mat': ['all', 'Mat üzərində core və duruş məşqləri.'],
    'Yin Yoga': ['all', 'Uzun saxlanılan pozalar, sakit və bərpaedici dərs.'],
  }
  const cls = (studio: string, title: string, kind: string, instructor: string, room: string, startsAt: string, dur: number, cap: number) => {
    const c = { id: id('c'), studio_id: studio, title, kind, instructor, room, starts_at: startsAt, duration_min: dur, capacity: cap, is_cancelled: false,
      level: DESC[title]?.[0] ?? 'all', description: DESC[title]?.[1] ?? null, created_at: nowIso() }
    classes.push(c); return c
  }
  for (let d = -7; d < 8; d++) {
    const dow = (today.getDay() + d + 7) % 7
    if (dow !== 0) cls('s1', 'Sabah Vinyasa', 'yoga', 'Nərgiz', 'Zal 1', at(d, 8), 60, 12)
    cls('s1', 'Reformer Pilates', 'reformer', 'Leyla', 'Reformer zalı', at(d, 19), 50, 6)
    cls('s1', 'Hatha Yoga', 'yoga', 'Nərgiz', 'Zal 1', at(d, 20, 15), 75, 14)
    if (dow % 2) cls('s1', 'Stretching', 'stretching', 'Aynur', 'Zal 2', at(d, 21, 30), 45, 10)
    if (d >= 0) {
      cls('s2', 'Reformer Başlanğıc', 'reformer', 'Səidə', 'Reformer zalı', at(d, 10), 50, 5)
      cls('s2', 'Pilates Mat', 'pilates_mat', 'Səidə', 'Zal', at(d, 18, 30), 55, 12)
      cls('s3', 'Yin Yoga', 'yoga', 'Kənan', 'Bağ zalı', at(d, 19, 30), 75, 16)
    }
  }

  // Digər müştərilərin rezervasiyaları (deterministik)
  const bookings: Row[] = []
  const clients = profiles.slice(1)
  classes.filter(c => c.studio_id === 's1').forEach((c, ci) => {
    const past = new Date(c.starts_at).getTime() < Date.now()
    const fill = c.kind === 'reformer' ? c.capacity : Math.round(c.capacity * (0.35 + ((ci * 37) % 50) / 100))
    for (let k = 0; k < Math.min(fill, clients.length); k++) {
      const u = clients[(ci + k * 5) % clients.length]
      if (bookings.some(b => b.class_id === c.id && b.user_id === u.id)) continue
      const m = memberships.find(x => x.user_id === u.id && x.studio_id === 's1')!
      let status: Status = past ? ((ci + k) % 9 === 0 ? 'no_show' : 'attended') : ((ci + k) % 3 === 0 ? 'booked' : 'confirmed')
      bookings.push({ id: id('b'), class_id: c.id, user_id: u.id, membership_id: m.id, status, created_at: nowIso(),
        confirmed_at: status === 'confirmed' ? nowIso() : null, cancelled_at: null, checked_in_at: status === 'attended' ? c.starts_at : null, promoted_at: null })
      if (m.credits_total === null || m.credits_used < m.credits_total) m.credits_used++
    }
    // Reformer dolu olduğu üçün gözləmə siyahısı
    if (c.kind === 'reformer' && !past) {
      [clients[(ci + 3) % clients.length], clients[(ci + 8) % clients.length]].forEach(u => {
        if (!bookings.some(b => b.class_id === c.id && b.user_id === u.id))
          bookings.push({ id: id('b'), class_id: c.id, user_id: u.id, membership_id: null, status: 'waitlist', created_at: nowIso(), confirmed_at: null, cancelled_at: null, checked_in_at: null, promoted_at: null })
      })
    }
  })
  // Hər dərs üçün tutumdan artıq yazılmanın qarşısını al
  classes.forEach(c => {
    const list = bookings.filter(b => b.class_id === c.id && holds(b.status))
    list.slice(c.capacity).forEach(b => { b.status = 'waitlist'; b.membership_id = null })
  })

  const notifications: Row[] = [
    { id: id('n'), user_id: ME, title: 'Xoş gəlmisiniz, Aysel!', body: 'Dərslərə yazılın, gəlişinizi "Gəlirəm" ilə təsdiq edin. Bildirişlər burada görünəcək.', link: '/', created_at: new Date(Date.now() - 12 * 86400_000).toISOString(), read_at: nowIso() },
    { id: id('n'), user_id: ME, title: 'Yeni paket: 10 reformer dərsi', body: 'Prana Pilates · 10 dərs, 45 gün', link: '/me', created_at: new Date(Date.now() - 5 * 86400_000).toISOString(), read_at: null },
  ]
  const favorite_instructors: Row[] = [{ user_id: ME, studio_id: 's1', instructor: 'Nərgiz' }]
  // Nümunə müştərilərin paketləri real görünsün: hər birində bir neçə dərs qalsın
  memberships.filter(m => m.user_id !== ME && m.credits_total !== null).forEach((m, i) => {
    m.credits_used = Math.min(m.credits_used, m.credits_total - 1 - (i % 5))
  })
  // "İndi" dərsi: demonu açandan 15 dəqiqə sonra başlayır, "Studiyadayam" düyməsini sınamaq üçün
  const soon = new Date(Date.now() + 15 * 60_000); soon.setSeconds(0, 0)
  const nowClass = cls('s1', 'Pilates Core', 'pilates_mat', 'Leyla', 'Zal 2', soon.toISOString(), 50, 10)
  // Platforma admini (müştəri deyil, heç bir salona üzv deyil)
  profiles.push({ id: ADMIN, full_name: 'Platforma admini', phone: null, email: 'admin@demo.az', birth_date: null, health_note: null, health_consent: false, privacy_accepted_at: nowIso(), created_at: daysAgo(90) })
  const platform_admins: Row[] = [{ user_id: ADMIN }]
  // Nümunə giriş tarixçəsi
  const UAS = ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile Safari/604.1',
    'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 Chrome/131.0 Safari/537.36']
  const login_events: Row[] = []
  profiles.filter(p => p.id !== ADMIN).forEach((p, i) => {
    const n = 1 + ((i * 7) % 6)
    for (let k = 0; k < n; k++) login_events.push({ user_id: p.id, at: new Date(Date.now() - (k * 2.3 + i * 0.37 + 0.05) * 86400_000).toISOString(), user_agent: UAS[(i + k) % 3] })
  })
  const db: DB = { profiles, studios, studio_staff, classes, plans, memberships, bookings, notifications, favorite_instructors, studio_members, platform_admins, login_events }
  {
    const m = memberships.find(x => x.user_id === ME && x.studio_id === 's1')!
    db.bookings.push({ id: id('b'), class_id: nowClass.id, user_id: ME, membership_id: m.id, status: 'confirmed', created_at: nowIso(), confirmed_at: nowIso(), cancelled_at: null, checked_in_at: null, promoted_at: null })
    m.credits_used++
  }

  // Mənim (Aysel) rezervasiyalarım: keçmiş 3 dərs + yaxın dərslər
  const myMem = memberships.find(m => m.user_id === ME && m.studio_id === 's1')!
  const s1 = classes.filter(c => c.studio_id === 's1')
  s1.filter(c => c.title === 'Hatha Yoga' && new Date(c.starts_at).getTime() < Date.now()).slice(-3).forEach((c, i) => {
    dropBooking(db, c.id, ME)
    db.bookings.push({ id: id('b'), class_id: c.id, user_id: ME, membership_id: myMem.id, status: i === 1 ? 'late_cancel' : 'attended', created_at: nowIso(), confirmed_at: null, cancelled_at: null, checked_in_at: null, promoted_at: null })
    myMem.credits_used++
  })
  const upcoming = s1.filter(c => new Date(c.starts_at).getTime() > Date.now() + 3 * HOUR)
  const hatha = upcoming.find(c => c.title === 'Hatha Yoga')
  const vinyasa = upcoming.find(c => c.title === 'Sabah Vinyasa' && c !== hatha)
  if (hatha) {
    makeRoom(db, hatha)
    db.bookings.push({ id: id('b'), class_id: hatha.id, user_id: ME, membership_id: myMem.id, status: 'booked', created_at: nowIso(), confirmed_at: null, cancelled_at: null, checked_in_at: null, promoted_at: nowIso() })
    myMem.credits_used++
    db.notifications.push({ id: id('n'), user_id: ME, title: 'Gözləmə siyahısından keçdiniz', body: 'Hatha Yoga. Gələ bilməsəniz cərimə olmadan ləğv edin: dərs paketinizə qaytarılacaq.', link: '/me', created_at: nowIso(), read_at: null })
  }
  if (vinyasa) { makeRoom(db, vinyasa); db.bookings.push({ id: id('b'), class_id: vinyasa.id, user_id: ME, membership_id: myMem.id, status: 'confirmed', created_at: nowIso(), confirmed_at: nowIso(), cancelled_at: null, checked_in_at: null, promoted_at: null }); myMem.credits_used++ }
  return db
}

function dropBooking(db: DB, classId: string, userId: string) {
  db.bookings = db.bookings.filter(b => !(b.class_id === classId && b.user_id === userId))
}
function makeRoom(db: DB, c: Row) {
  const list = db.bookings.filter(b => b.class_id === c.id && holds(b.status))
  if (list.length >= c.capacity) { const b = list[list.length - 1]; b.status = 'waitlist'; b.membership_id = null }
}

/* ------------------------------ Yaddaş ------------------------------ */
let db: DB = load()
function load(): DB {
  try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s) } catch { /* yaddaş əlçatan deyil */ }
  return seed()
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* yalnız yaddaşda qalır */ } }
export function resetDemo() { db = seed(); save() }

/* ------------------------------ Biznes məntiqi ------------------------------ */
class ApiError extends Error {}
const fail = (m: string): never => { throw new ApiError(m) }

let current: string | null = null
const uid = () => current
const isPlatformAdmin = () => db.platform_admins.some(a => a.user_id === uid())
const staffRole = (studio: string) => db.studio_staff.find(s => s.studio_id === studio && s.user_id === uid())?.role as string | undefined
const isMember = (studio: string, user: string | null) => db.studio_members.some(m => m.studio_id === studio && m.user_id === user)
const isStaff = (studio: string, roles = ['owner', 'admin', 'instructor']) => isPlatformAdmin() || roles.includes(staffRole(studio) ?? '')
const cls = (cid: string) => db.classes.find(c => c.id === cid) ?? fail('Dərs tapılmadı')
const studioOf = (c: Row) => db.studios.find(s => s.id === c.studio_id)!
const localDate = (c: Row) => ymd(new Date(c.starts_at))

function usable(user: string, studio: string, on: string) {
  return db.memberships
    .filter(m => m.user_id === user && m.studio_id === studio && m.starts_on <= on && m.expires_on >= on
      && (!m.frozen_until || m.frozen_until < on) && (m.credits_total === null || m.credits_used < m.credits_total))
    .sort((a, b) => Number(a.credits_total === null) - Number(b.credits_total === null) || a.expires_on.localeCompare(b.expires_on))[0]
}
const taken = (cid: string) => db.bookings.filter(b => b.class_id === cid && holds(b.status)).length

function notifyUser(user: string, title: string, body: string, link = '/me') {
  db.notifications.push({ id: id('n'), user_id: user, title, body, link, created_at: nowIso(), read_at: null })
}
const hhmm = (iso: string) => { const d = new Date(iso); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

function promote(cid: string) {
  const c = cls(cid)
  if (c.is_cancelled || new Date(c.starts_at).getTime() <= Date.now()) return
  let free = c.capacity - taken(cid)
  for (const w of db.bookings.filter(b => b.class_id === cid && b.status === 'waitlist').sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (free <= 0) break
    const m = usable(w.user_id, c.studio_id, localDate(c))
    if (!m) continue
    m.credits_used++
    Object.assign(w, { status: 'booked', membership_id: m.id, promoted_at: nowIso() })
    notifyUser(w.user_id, 'Gözləmə siyahısından keçdiniz', `${c.title} · ${hhmm(c.starts_at)}. Gələ bilməsəniz ləğv edin: dərs paketinizə qaytarılacaq.`)
    free--
  }
}

const rpc: Record<string, (a: Row) => unknown> = {
  get_schedule: ({ p_studio_id, p_from, p_to }) => db.classes
    .filter(c => c.studio_id === p_studio_id && c.starts_at >= new Date(p_from).toISOString() && c.starts_at < new Date(p_to).toISOString())
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
    .map(c => {
      const mine = db.bookings.find(b => b.class_id === c.id && b.user_id === uid())
      return { ...c, taken: taken(c.id), waitlist: db.bookings.filter(b => b.class_id === c.id && b.status === 'waitlist').length,
        my_status: mine?.status ?? null, my_booking_id: mine?.id ?? null }
    }),

  book_class: ({ p_class_id }) => {
    const me = uid() ?? fail('Əvvəlcə daxil olun')
    const c = cls(p_class_id)
    if (c.is_cancelled) fail('Bu dərs ləğv edilib')
    if (new Date(c.starts_at).getTime() <= Date.now()) fail('Dərs artıq başlayıb')
    const old = db.bookings.find(b => b.class_id === c.id && b.user_id === me)
    if (old && !['cancelled', 'late_cancel'].includes(old.status)) fail('Bu dərsə artıq yazılmısınız')
    const m = usable(me, c.studio_id, localDate(c)) ?? fail('Bu studiyada aktiv paketiniz yoxdur (və ya dərsləriniz bitib)')
    let status: Status = 'waitlist'
    let memId: string | null = null
    if (taken(c.id) < c.capacity) { status = 'booked'; m.credits_used++; memId = m.id }
    const row = { class_id: c.id, user_id: me, membership_id: memId, status, created_at: nowIso(), confirmed_at: null, cancelled_at: null, checked_in_at: null, promoted_at: null }
    if (old) Object.assign(old, row); else db.bookings.push({ id: id('b'), ...row })
    return status
  },

  confirm_booking: ({ p_booking_id }) => {
    const b = db.bookings.find(x => x.id === p_booking_id && x.user_id === uid()) ?? fail('Rezervasiya tapılmadı')
    if (b.status !== 'booked') fail('Bu rezervasiya təsdiq edilə bilməz')
    if (new Date(cls(b.class_id).starts_at).getTime() <= Date.now()) fail('Dərs artıq başlayıb')
    Object.assign(b, { status: 'confirmed', confirmed_at: nowIso() })
    return null
  },

  cancel_booking: ({ p_booking_id }) => {
    const b = db.bookings.find(x => x.id === p_booking_id) ?? fail('Rezervasiya tapılmadı')
    const c = cls(b.class_id); const s = studioOf(c)
    const staff = isStaff(c.studio_id, ['owner', 'admin'])
    if (b.user_id !== uid() && !staff) fail('İcazə yoxdur')
    if (!['booked', 'confirmed', 'waitlist'].includes(b.status)) fail('Bu rezervasiya ləğv edilə bilməz')
    if (new Date(c.starts_at).getTime() <= Date.now()) fail('Dərs artıq başlayıb')
    const prev = b.status
    let next: Status
    if (prev === 'waitlist') next = 'cancelled'
    else if ((staff && b.user_id !== uid()) || b.promoted_at || Date.now() <= new Date(c.starts_at).getTime() - s.cancel_cutoff_hours * HOUR) {
      next = 'cancelled'
      const m = db.memberships.find(x => x.id === b.membership_id); if (m) m.credits_used = Math.max(0, m.credits_used - 1)
    } else next = 'late_cancel'
    Object.assign(b, { status: next, cancelled_at: nowIso() })
    if (prev === 'booked' || prev === 'confirmed') promote(c.id)
    return next
  },

  create_studio: ({ p_name, p_address }) => {
    const me = uid() ?? fail('Əvvəlcə daxil olun')
    const s = { id: id('s'), name: p_name, address: p_address, phone: null, instagram: null, timezone: 'Asia/Baku', cancel_cutoff_hours: 12, require_confirmation: false, confirm_deadline_hours: 2, is_verified: false, self_checkin: true, created_at: nowIso() }
    db.studios.push(s); db.studio_staff.push({ studio_id: s.id, user_id: me, role: 'owner' })
    return s.id
  },

  add_staff: ({ p_studio_id, p_email, p_role }) => {
    if (!isStaff(p_studio_id, ['owner'])) fail('Yalnız sahib işçi əlavə edə bilər')
    const p = db.profiles.find(x => x.email?.toLowerCase() === String(p_email).trim().toLowerCase())
      ?? fail('Bu e-poçtla istifadəçi tapılmadı (əvvəlcə qeydiyyatdan keçməlidir)')
    db.studio_staff = db.studio_staff.filter(s => !(s.studio_id === p_studio_id && s.user_id === p.id))
    db.studio_staff.push({ studio_id: p_studio_id, user_id: p.id, role: p_role })
    return null
  },

  get_class_roster: ({ p_class_id }) => {
    const c = cls(p_class_id)
    if (!isStaff(c.studio_id)) fail('İcazə yoxdur')
    const rank = (s: Status) => (holds(s) ? 0 : s === 'waitlist' ? 1 : 2)
    return db.bookings.filter(b => b.class_id === c.id)
      .sort((a, b) => rank(a.status) - rank(b.status) || a.created_at.localeCompare(b.created_at))
      .map(b => {
        const p = db.profiles.find(x => x.id === b.user_id)!
        const m = db.memberships.find(x => x.id === b.membership_id)
        const attended = db.bookings.filter(x => x.user_id === p.id && x.status === 'attended' && cls(x.class_id).studio_id === c.studio_id).length
        return { booking_id: b.id, user_id: p.id, full_name: p.full_name, phone: p.phone, email: p.email, status: b.status,
          created_at: b.created_at, confirmed_at: b.confirmed_at, checked_in_at: b.checked_in_at,
          membership_name: m?.name ?? null, credits_left: m && m.credits_total !== null ? m.credits_total - m.credits_used : null,
          attended_count: attended, birth_date: p.birth_date ?? null, health_note: p.health_consent ? p.health_note : null, promoted_at: b.promoted_at }
      })
  },

  mark_attendance: ({ p_booking_id, p_attended }) => {
    const b = db.bookings.find(x => x.id === p_booking_id) ?? fail('Rezervasiya tapılmadı')
    if (!isStaff(cls(b.class_id).studio_id)) fail('İcazə yoxdur')
    if (!holds(b.status)) fail('Bu şəxs dərsdə yer tutmur')
    Object.assign(b, { status: p_attended ? 'attended' : 'no_show', checked_in_at: p_attended ? nowIso() : null })
    return null
  },

  find_clients: ({ p_studio_id, p_query }) => {
    if (!isStaff(p_studio_id, ['owner', 'admin'])) fail('İcazə yoxdur')
    const q = String(p_query).trim().toLowerCase()
    if (q.length < 3) return []
    const qd = q.replace(/\D/g, '')
    const mine = (pid: string) => isMember(p_studio_id, pid) || db.memberships.some(m => m.user_id === pid && m.studio_id === p_studio_id)
      || db.bookings.some(b => b.user_id === pid && cls(b.class_id).studio_id === p_studio_id)
    const digits = (x: string | null) => (x ?? '').replace(/\D/g, '')
    return db.profiles.filter(p =>
      (mine(p.id) && [p.email, p.phone, p.full_name].some(v => v?.toLowerCase().includes(q)))
      || p.email?.toLowerCase() === q
      || (qd.length >= 9 && digits(p.phone).slice(-9) === qd.slice(-9)))
      .sort((a, b) => a.full_name.localeCompare(b.full_name)).slice(0, 20)
      .map(({ id, full_name, phone, email }) => ({ id, full_name, phone, email }))
  },

  assign_membership: ({ p_studio_id, p_user_id, p_plan_id, p_starts_on, p_amount, p_method }) => {
    if (!isStaff(p_studio_id, ['owner', 'admin'])) fail('İcazə yoxdur')
    const pl = db.plans.find(x => x.id === p_plan_id && x.studio_id === p_studio_id) ?? fail('Paket tapılmadı')
    const starts = p_starts_on ?? ymd(new Date())
    const m = { id: id('m'), user_id: p_user_id, studio_id: p_studio_id, plan_id: pl.id, name: pl.name, credits_total: pl.credits,
      credits_used: 0, starts_on: starts, expires_on: addDaysYmd(starts, pl.valid_days - 1), frozen_until: null,
      amount_paid: p_amount ?? pl.price, payment_method: p_method ?? 'cash', created_by: uid(), created_at: nowIso() }
    db.memberships.push(m)
    if (!isMember(p_studio_id, p_user_id)) db.studio_members.push({ studio_id: p_studio_id, user_id: p_user_id, source: 'admin', joined_at: nowIso() })
    const st = db.studios.find(x => x.id === p_studio_id)!
    notifyUser(p_user_id, `Yeni paket: ${pl.name}`, `${st.name} · ${pl.credits ? pl.credits + ' dərs' : 'limitsiz'}, ${m.expires_on.split('-').reverse().join('.')} tarixinədək`)
    return m.id
  },

  freeze_membership: ({ p_membership_id, p_until }) => {
    const m = db.memberships.find(x => x.id === p_membership_id)
    if (!m || !isStaff(m.studio_id, ['owner', 'admin'])) fail('İcazə yoxdur')
    const today = ymd(new Date())
    if (m!.frozen_until && m!.frozen_until >= today) fail('Artıq dondurulub')
    if (p_until < today) fail('Tarix keçmişdədir')
    const days = Math.round((new Date(p_until).getTime() - new Date(today).getTime()) / 86400_000) + 1
    Object.assign(m!, { frozen_until: p_until, expires_on: addDaysYmd(m!.expires_on, days) })
    return null
  },

  join_studio: ({ p_studio_id }) => {
    const me = uid() ?? fail('Əvvəlcə daxil olun')
    if (!db.studios.some(x => x.id === p_studio_id && x.is_verified)) fail('Studiya tapılmadı')
    if (!isMember(p_studio_id, me)) db.studio_members.push({ studio_id: p_studio_id, user_id: me, source: 'self', joined_at: nowIso() })
    return null
  },

  leave_studio: ({ p_studio_id }) => {
    db.studio_members = db.studio_members.filter(m => !(m.studio_id === p_studio_id && m.user_id === uid()))
    return null
  },

  add_member: ({ p_studio_id, p_user_id }) => {
    if (!isStaff(p_studio_id, ['owner', 'admin'])) fail('İcazə yoxdur')
    if (!isMember(p_studio_id, p_user_id)) {
      db.studio_members.push({ studio_id: p_studio_id, user_id: p_user_id, source: 'admin', joined_at: nowIso() })
      const st = db.studios.find(x => x.id === p_studio_id)!
      notifyUser(p_user_id, 'Studiyaya əlavə olundunuz', `${st.name} sizi üzv kimi əlavə etdi. Cədvələ baxıb dərsə yazıla bilərsiniz.`, '/schedule')
    }
    return null
  },

  remove_member: ({ p_studio_id, p_user_id }) => {
    if (!isStaff(p_studio_id, ['owner', 'admin'])) fail('İcazə yoxdur')
    db.studio_members = db.studio_members.filter(m => !(m.studio_id === p_studio_id && m.user_id === p_user_id))
    return null
  },

  get_members: ({ p_studio_id }) => {
    if (!isStaff(p_studio_id, ['owner', 'admin'])) fail('İcazə yoxdur')
    const today = ymd(new Date())
    return db.studio_members.filter(m => m.studio_id === p_studio_id)
      .sort((a, b) => b.joined_at.localeCompare(a.joined_at))
      .map(sm => {
        const p = db.profiles.find(x => x.id === sm.user_id)!
        const am = db.memberships.filter(m => m.user_id === p.id && m.studio_id === p_studio_id && m.expires_on >= today
          && (m.credits_total === null || m.credits_used < m.credits_total)).sort((a, b) => a.expires_on.localeCompare(b.expires_on))[0]
        const visits = db.bookings.filter(b => b.user_id === p.id && b.status === 'attended' && cls(b.class_id).studio_id === p_studio_id)
          .map(b => cls(b.class_id).starts_at).sort()
        return { user_id: p.id, full_name: p.full_name, phone: p.phone, email: p.email, source: sm.source, joined_at: sm.joined_at,
          credits_left: am && am.credits_total !== null ? am.credits_total - am.credits_used : null, has_active: Boolean(am),
          expires_on: am?.expires_on ?? null, attended: visits.length, last_visit: visits[visits.length - 1] ?? null }
      })
  },

  self_check_in: ({ p_booking_id }) => {
    const b = db.bookings.find(x => x.id === p_booking_id && x.user_id === uid()) ?? fail('Rezervasiya tapılmadı')
    const c = cls(b.class_id); const st = studioOf(c)
    if (!st.self_checkin) fail('Bu studiyada qeydiyyatı resepsiya aparır')
    if (!['booked', 'confirmed'].includes(b.status)) fail('Bu dərs üçün qeyd olunmaq mümkün deyil')
    const start = new Date(c.starts_at).getTime()
    if (Date.now() < start - 30 * 60_000 || Date.now() > start + c.duration_min * 60_000)
      fail('Qeyd olunmaq dərsdən 30 dəqiqə əvvəl açılır və dərs bitənə qədər davam edir')
    Object.assign(b, { status: 'attended', checked_in_at: nowIso() })
    return null
  },

  get_staff: ({ p_studio_id }) => {
    if (!isStaff(p_studio_id, ['owner', 'admin'])) fail('İcazə yoxdur')
    return db.studio_staff.filter(x => x.studio_id === p_studio_id).map(x => {
      const p = db.profiles.find(y => y.id === x.user_id)!
      return { user_id: x.user_id, full_name: p.full_name, email: p.email, role: x.role }
    })
  },

  remove_staff: ({ p_studio_id, p_user_id }) => {
    if (!isStaff(p_studio_id, ['owner'])) fail('Yalnız sahib işçini çıxara bilər')
    const before = db.studio_staff.length
    db.studio_staff = db.studio_staff.filter(x => !(x.studio_id === p_studio_id && x.user_id === p_user_id && x.role !== 'owner'))
    if (db.studio_staff.length === before) fail('Sahibi çıxarmaq olmaz')
    return null
  },

  my_stats: () => {
    const me = uid()
    const out: Record<string, Row> = {}
    const month = new Date().toISOString().slice(0, 7)
    db.bookings.filter(b => b.user_id === me && b.status === 'attended').forEach(b => {
      const c = cls(b.class_id); const st = db.studios.find(x => x.id === c.studio_id)!
      const o = out[c.studio_id] ??= { studio_id: c.studio_id, studio_name: st.name, attended: 0, this_month: 0, first_class: c.starts_at.slice(0, 10) }
      o.attended++; if (c.starts_at.slice(0, 7) === month) o.this_month++
      if (c.starts_at.slice(0, 10) < o.first_class) o.first_class = c.starts_at.slice(0, 10)
    })
    return Object.values(out)
  },

  /* ---------- Platforma admini ---------- */
  admin_whoami: () => isPlatformAdmin(),
  admin_overview: () => {
    if (!isPlatformAdmin()) fail('İcazə yoxdur')
    const users = db.profiles.filter(p => !db.platform_admins.some(a => a.user_id === p.id))
    const today = ymd(new Date()), week = Date.now() - 7 * 86400_000
    const ev = db.login_events.filter(e => users.some(u => u.id === e.user_id)).sort((a, b) => b.at.localeCompare(a.at))
    return {
      studios: db.studios.length, verified: db.studios.filter(s => s.is_verified).length, users: users.length,
      logins_today: ev.filter(e => ymd(new Date(e.at)) === today).length,
      active_7d: new Set(ev.filter(e => new Date(e.at).getTime() >= week).map(e => e.user_id)).size,
      bookings_7d: db.bookings.filter(b => new Date(b.created_at).getTime() >= week).length,
      logins_by_day: Array.from({ length: 7 }, (_, i) => { const d = addDaysYmd(today, i - 6); return { day: d, n: ev.filter(e => ymd(new Date(e.at)) === d).length } }),
      recent_logins: ev.slice(0, 12).map(e => { const p = users.find(u => u.id === e.user_id)!; return { user_id: p.id, full_name: p.full_name, email: p.email, at: e.at, user_agent: e.user_agent } }),
    }
  },
  admin_users: ({ p_query }) => {
    if (!isPlatformAdmin()) fail('İcazə yoxdur')
    const q = String(p_query ?? '').toLowerCase()
    return db.profiles
      .filter(p => !db.platform_admins.some(a => a.user_id === p.id))
      .filter(p => !q || `${p.full_name} ${p.email ?? ''} ${p.phone ?? ''}`.toLowerCase().includes(q))
      .map(p => {
        const ev = db.login_events.filter(e => e.user_id === p.id).sort((a, b) => b.at.localeCompare(a.at))
        const st = db.studio_members.filter(m => m.user_id === p.id).map(m => db.studios.find(s => s.id === m.studio_id)?.name).filter(Boolean)
        return { id: p.id, full_name: p.full_name, email: p.email, phone: p.phone, created_at: p.created_at, last_login: ev[0]?.at ?? null, login_count: ev.length, studios: st.join(', ') || null }
      })
      .sort((a, b) => String(b.last_login ?? '').localeCompare(String(a.last_login ?? '')))
  },
  admin_user_detail: ({ p_user_id }) => {
    if (!isPlatformAdmin()) fail('İcazə yoxdur')
    const p = db.profiles.find(x => x.id === p_user_id)
    if (!p) return null
    const sname = (id: string) => db.studios.find(s => s.id === id)?.name ?? ''
    return {
      profile: p,
      logins: db.login_events.filter(e => e.user_id === p.id).sort((a, b) => b.at.localeCompare(a.at)).map(e => ({ at: e.at, user_agent: e.user_agent })),
      studios: db.studio_members.filter(m => m.user_id === p.id).map(m => ({ name: sname(m.studio_id), joined_at: m.joined_at, source: m.source })),
      memberships: db.memberships.filter(m => m.user_id === p.id).sort((a, b) => b.starts_on.localeCompare(a.starts_on))
        .map(m => ({ studio_name: sname(m.studio_id), name: m.name, credits_total: m.credits_total, credits_used: m.credits_used, starts_on: m.starts_on, expires_on: m.expires_on, amount_paid: m.amount_paid, payment_method: m.payment_method })),
      bookings: db.bookings.filter(b => b.user_id === p.id).map(b => { const c = db.classes.find(x => x.id === b.class_id)!; return { title: c.title, studio_name: sname(c.studio_id), starts_at: c.starts_at, status: b.status } })
        .sort((a, b) => b.starts_at.localeCompare(a.starts_at)),
    }
  },
  admin_save_studio: ({ p_id, p_name, p_address, p_phone, p_instagram, p_is_verified }) => {
    if (!isPlatformAdmin()) fail('İcazə yoxdur')
    if (!String(p_name ?? '').trim()) fail('Müəssisənin adını yazın')
    const vals = { name: String(p_name).trim(), address: p_address, phone: p_phone, instagram: p_instagram, is_verified: !!p_is_verified }
    if (p_id) { const s = db.studios.find(x => x.id === p_id) ?? fail('Müəssisə tapılmadı'); Object.assign(s, vals); return s.id }
    const s = { id: id('s'), timezone: 'Asia/Baku', cancel_cutoff_hours: 12, require_confirmation: false, confirm_deadline_hours: 2, self_checkin: true, created_at: nowIso(), ...vals }
    db.studios.push(s); return s.id
  },

  studio_stats: ({ p_studio_id, p_days }) => {
    if (!isStaff(p_studio_id, ['owner', 'admin'])) fail('İcazə yoxdur')
    const from = Date.now() - (p_days ?? 30) * 86400_000
    const cl = db.classes.filter(c => c.studio_id === p_studio_id && !c.is_cancelled && new Date(c.starts_at).getTime() >= from && new Date(c.starts_at).getTime() < Date.now())
    const bk = db.bookings.filter(b => cl.some(c => c.id === b.class_id))
    const fill = cl.length ? cl.reduce((s, c) => s + (taken(c.id) * 100) / c.capacity, 0) / cl.length : null
    return [{
      classes_count: cl.length, avg_fill_pct: fill === null ? null : Math.round(fill * 10) / 10,
      attended: bk.filter(b => b.status === 'attended').length, no_shows: bk.filter(b => b.status === 'no_show').length,
      late_cancels: bk.filter(b => b.status === 'late_cancel').length,
      revenue: db.memberships.filter(m => m.studio_id === p_studio_id && new Date(m.created_at).getTime() >= from).reduce((s, m) => s + Number(m.amount_paid), 0),
    }]
  },
}

/* ------------------------------ Cədvəl sorğuları (PostgREST) ------------------------------ */
function embed(table: string, r: Row, select: string): Row {
  const out: Row = { ...r }
  const studio = (sid: string) => db.studios.find(s => s.id === sid)
  if (table === 'studio_staff' && select.includes('studios')) out.studios = { name: studio(r.studio_id)?.name }
  if (table === 'studio_members' && select.includes('studios')) out.studios = { ...studio(r.studio_id) }
  if (table === 'memberships' && select.includes('studios')) out.studios = { name: studio(r.studio_id)?.name }
  if (table === 'memberships' && select.includes('profiles')) {
    const p = db.profiles.find(x => x.id === r.user_id); out.profiles = p ? { id: p.id, full_name: p.full_name, phone: p.phone, email: p.email } : null
  }
  if (table === 'classes' && select.includes('studios')) out.studios = { name: studio(r.studio_id)?.name }
  if (table === 'bookings' && select.includes('classes')) {
    const c = db.classes.find(x => x.id === r.class_id)!
    const s = studio(c.studio_id)!
    out.classes = { ...c, studios: { id: s.id, name: s.name, cancel_cutoff_hours: s.cancel_cutoff_hours, self_checkin: s.self_checkin } }
  }
  return out
}

function visible(table: string, r: Row): boolean {
  const me = uid()
  if (table === 'platform_admins' || table === 'login_events') return isPlatformAdmin()
  if (isPlatformAdmin()) return true
  switch (table) {
    case 'profiles': return r.id === me || db.memberships.some(m => m.user_id === r.id && isStaff(m.studio_id))
      || db.studio_members.some(m => m.user_id === r.id && isStaff(m.studio_id))
    case 'studio_members': return r.user_id === me || isStaff(r.studio_id)
    case 'studio_staff': return r.user_id === me || isStaff(r.studio_id)
    case 'memberships': return r.user_id === me || isStaff(r.studio_id)
    case 'bookings': return r.user_id === me || isStaff(cls(r.class_id).studio_id)
    case 'notifications': case 'favorite_instructors': return r.user_id === me
    default: return true
  }
}

function applyFilters(rows: Row[], params: URLSearchParams) {
  let out = rows
  params.forEach((v, k) => {
    if (['select', 'order', 'limit', 'offset', 'columns'].includes(k)) return
    const [op, ...rest] = v.split('.'); const val = rest.join('.')
    out = out.filter(r => {
      const x = r[k] === null || r[k] === undefined ? 'null' : String(r[k])
      if (op === 'eq') return x === val
      if (op === 'is') return x === val
      if (op === 'gte') return x >= val
      if (op === 'lte') return x <= val
      if (op === 'gt') return x > val
      if (op === 'lt') return x < val
      return true
    })
  })
  const order = params.get('order')
  if (order) {
    const [col, dir] = order.split('.')
    out = [...out].sort((a, b) => String(a[col] ?? '').localeCompare(String(b[col] ?? '')) * (dir === 'desc' ? -1 : 1))
  }
  const limit = params.get('limit'); if (limit) out = out.slice(0, Number(limit))
  return out
}

function table(method: string, name: keyof DB, params: URLSearchParams, body: any): unknown {
  const all = db[name]
  if (method === 'GET') {
    return applyFilters(all.filter(r => visible(name, r)), params).map(r => embed(name, r, params.get('select') ?? '*'))
  }
  const adminOf = (studio: string) => isStaff(studio, ['owner', 'admin'])
  if (method === 'POST') {
    const list: Row[] = Array.isArray(body) ? body : [body]
    for (const r of list) {
      if (name === 'favorite_instructors') {
        if (r.user_id !== uid()) fail('İcazə yoxdur')
        if (!all.some(x => x.user_id === r.user_id && x.studio_id === r.studio_id && x.instructor === r.instructor)) all.push({ ...r })
        continue
      }
      if (!['classes', 'plans'].includes(name) || !adminOf(r.studio_id)) fail('İcazə yoxdur')
      if (name === 'classes' && !(r.capacity > 0)) fail('Tutum 0-dan böyük olmalıdır')
      all.push({ id: id(name.slice(0, 1)), created_at: nowIso(), is_cancelled: false, is_active: true, level: 'all', description: null, ...r })
    }
    return null
  }
  if (method === 'DELETE') {
    if (name !== 'favorite_instructors') fail('İcazə yoxdur')
    const targets = applyFilters(all, params).filter(r => r.user_id === uid())
    db.favorite_instructors = all.filter(r => !targets.includes(r))
    return null
  }
  if (method === 'PATCH') {
    const targets = applyFilters(all, params)
    for (const r of targets) {
      if (name === 'profiles') { if (r.id === uid()) Object.assign(r, body); continue }
      if (name === 'notifications') { if (r.user_id === uid()) Object.assign(r, { read_at: body.read_at }); continue }
      const studio = name === 'studios' ? r.id : r.studio_id
      if (!['classes', 'plans', 'studios'].includes(name) || !adminOf(studio)) continue
      if (name === 'studios' && !isPlatformAdmin() && body.is_verified !== undefined && body.is_verified !== r.is_verified) fail('Studiyanı yalnız platforma təsdiq edə bilər')
      if (name === 'classes') {
        if (body.capacity !== undefined && body.capacity < r.capacity && body.capacity < taken(r.id))
          fail(`Tutum yazılanların sayından (${taken(r.id)}) az ola bilməz`)
        const wasCancelled = r.is_cancelled; const oldCap = r.capacity
        Object.assign(r, body)
        if (r.is_cancelled && !wasCancelled) {
          db.bookings.filter(b => b.class_id === r.id && ['booked', 'confirmed', 'waitlist'].includes(b.status)).forEach(b => {
            const m = db.memberships.find(x => x.id === b.membership_id)
            if (m && b.status !== 'waitlist') m.credits_used = Math.max(0, m.credits_used - 1)
            Object.assign(b, { status: 'cancelled', cancelled_at: nowIso() })
            notifyUser(b.user_id, 'Dərs ləğv edildi', `${r.title} · ${hhmm(r.starts_at)}. Dərsiniz paketinizə qaytarıldı.`)
          })
        } else if (r.capacity > oldCap) promote(r.id)
      } else Object.assign(r, body)
    }
    return null
  }
  return null
}

/* ------------------------------ fetch əvəzləyicisi ------------------------------ */
const json = (data: unknown, status = 200) =>
  new Response(data === null && status === 204 ? null : JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

function session(userId: string) {
  const p = db.profiles.find(x => x.id === userId)!
  return {
    access_token: `demo.${userId}`, refresh_token: `demo.${userId}`, token_type: 'bearer', expires_in: 86400,
    expires_at: Math.floor(Date.now() / 1000) + 86400,
    user: { id: userId, aud: 'authenticated', role: 'authenticated', email: p.email, app_metadata: {}, user_metadata: { full_name: p.full_name }, created_at: p.created_at },
  }
}

export async function demoFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const req = new Request(input, init)
  const url = new URL(req.url)
  const method = req.method.toUpperCase()
  const text = method === 'GET' || method === 'HEAD' ? '' : await req.text()
  const body = text ? JSON.parse(text) : {}
  const auth = req.headers.get('authorization') ?? ''
  const tokenUser = auth.startsWith('Bearer demo.') ? auth.slice('Bearer demo.'.length) : null
  current = tokenUser && db.profiles.some(p => p.id === tokenUser) ? tokenUser : null
  await new Promise(r => setTimeout(r, 120)) // real şəbəkə kimi hiss olunsun

  try {
    const path = url.pathname
    if (path.startsWith('/auth/v1/')) {
      const authErr = (msg: string, status = 400) => json({ code: status, error_code: 'invalid_credentials', msg, error: msg, error_description: msg }, status)
      if (path.endsWith('/token')) {
        if (body.refresh_token) {
          const u = String(body.refresh_token).replace('demo.', '')
          return db.profiles.some(p => p.id === u) ? json(session(u)) : authErr('Invalid Refresh Token')
        }
        const p = db.profiles.find(x => x.email?.toLowerCase() === String(body.email ?? '').trim().toLowerCase())
        if (!p) return authErr('Invalid login credentials')
        // Admin hesabı yalnız düzgün şifrə ilə açılır
        if (db.platform_admins.some(a => a.user_id === p.id) && await sha256(String(body.password ?? '')) !== ADMIN_PW_SHA256) return authErr('Invalid login credentials')
        db.login_events.push({ user_id: p.id, at: nowIso(), user_agent: navigator.userAgent })
        save()
        return json(session(p.id))
      }
      if (path.endsWith('/signup')) {
        const email = String(body.email ?? '').trim().toLowerCase()
        if (db.profiles.some(x => x.email?.toLowerCase() === email)) return authErr('Bu e-poçtla hesab artıq var. "Giriş" bölməsindən daxil olun.', 422)
        const d = body.data ?? {}
        const p = { id: id('u'), full_name: d.full_name ?? '', phone: d.phone ?? null, email, birth_date: null, health_note: null,
          health_consent: false, privacy_accepted_at: d.privacy_accepted === 'true' ? nowIso() : null, created_at: nowIso() }
        db.profiles.push(p)
        const st = db.studios.find(x => x.id === d.studio_id && x.is_verified)
        if (st) db.studio_members.push({ studio_id: st.id, user_id: p.id, source: 'self', joined_at: nowIso() })
        notifyUser(p.id, 'Xoş gəlmisiniz!', st ? `${st.name} salonunu seçdiniz. Paket üçün admininizə yazın, sonra cədvəldən dərsə yazılın.` : 'Salonunuzu seçin və ya admininizdən sizi əlavə etməsini istəyin.', '/')
        save()
        return json(session(p.id))
      }
      if (path.endsWith('/user')) return current ? json(session(current).user) : authErr('Not logged in', 401)
      if (path.endsWith('/recover')) return json({})
      if (path.endsWith('/logout')) return new Response(null, { status: 204 })
      return json({})
    }
    let result: unknown
    if (path.startsWith('/rest/v1/rpc/')) {
      const fn = rpc[path.slice('/rest/v1/rpc/'.length)] ?? fail('Funksiya tapılmadı')
      result = fn(body)
    } else if (path.startsWith('/rest/v1/')) {
      const name = path.slice('/rest/v1/'.length) as keyof DB
      if (!(name in db)) fail('Cədvəl tapılmadı')
      if (method === 'HEAD') {
        const n = (table('GET', name, url.searchParams, body) as Row[]).length
        return new Response(null, { status: 200, headers: { 'content-range': `*/${n}` } })
      }
      result = table(method, name, url.searchParams, body)
      if (method !== 'GET') { save(); return new Response(null, { status: method === 'POST' ? 201 : 204 }) }
    } else return json({}, 404)
    save()
    const single = (req.headers.get('accept') ?? '').includes('vnd.pgrst.object')
    if (single) {
      const arr = result as Row[]
      if (!arr.length && !url.searchParams.has('limit')) {
        // maybeSingle () limit əlavə etmir; single() üçün 406
        return json({ code: 'PGRST116', message: 'Tapılmadı', details: '', hint: '' }, 406)
      }
      return json(arr[0] ?? null)
    }
    return json(result)
  } catch (e) {
    save()
    const message = e instanceof Error ? e.message : 'Xəta'
    return json({ code: 'P0001', message, details: null, hint: null }, 400)
  }
}
