const pad = (n: number) => String(n).padStart(2, '0')
const M = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']
export const dt = (iso: string | null | undefined) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export const day = (s: string | null | undefined) => {
  if (!s) return '—'
  const [y, m, d] = s.slice(0, 10).split('-').map(Number)
  return `${d} ${M[m - 1]} ${y}`
}
export const ago = (iso: string | null | undefined) => {
  if (!iso) return 'heç vaxt'
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'indicə'
  if (s < 3600) return `${Math.floor(s / 60)} dəq əvvəl`
  if (s < 86400) return `${Math.floor(s / 3600)} saat əvvəl`
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} gün əvvəl`
  return dt(iso)
}
/** Brauzer/cihaz adını user-agent mətnindən qısa çıxarır */
export const device = (ua: string | null | undefined) => {
  if (!ua) return '—'
  const os = /iPhone|iPad/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Mac OS/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Digər'
  const br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox\//.test(ua) ? 'Firefox' : ''
  return br ? `${os} · ${br}` : os
}
