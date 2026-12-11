import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const HUES = [262, 200, 330, 160, 25, 290, 215, 145]
const hue = (s: string) => HUES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length]

export const initials = (name: string) =>
  (name || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()

export function Ini({ name, size, square }: { name: string; size?: 'lg'; square?: boolean }) {
  const h = hue(name)
  return (
    <span className={`ini ${size ?? ''} ${square ? 'sq' : ''}`} aria-hidden="true"
      style={{ background: `linear-gradient(135deg, hsl(${h} 70% 62%), hsl(${h + 30} 65% 48%))` }}>
      {initials(name)}
    </span>
  )
}

export function PageHead({ title, sub, crumbs, action }: {
  title: ReactNode; sub?: ReactNode; crumbs?: [string, string?][]; action?: ReactNode
}) {
  return (
    <header className="ph">
      <div>
        {crumbs && (
          <nav className="crumbs" aria-label="Yol">
            {crumbs.map(([label, to], i) => (
              <span key={i} className="row" style={{ gap: 6 }}>
                {i > 0 && <span aria-hidden="true">/</span>}
                {to ? <Link to={to}>{label}</Link> : <span>{label}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </header>
  )
}

/** Son 24 saat ərzində girişi olanı yaşıl nöqtə ilə göstərir */
export const isRecent = (iso: string | null | undefined) => !!iso && Date.now() - new Date(iso).getTime() < 86400_000
