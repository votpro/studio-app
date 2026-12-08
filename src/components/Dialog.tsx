import { useEffect, useRef, useState } from 'react'

// Brauzerin alert/confirm/prompt pəncərələri əvəzinə tətbiqin öz dialoqu
type Req =
  | { kind: 'notify'; text: string; resolve: () => void }
  | { kind: 'ask'; text: string; danger?: boolean; resolve: (v: boolean) => void }
  | { kind: 'date'; text: string; value: string; resolve: (v: string | null) => void }

let push: ((r: Req) => void) | null = null
const queue: Req[] = []
const enqueue = (r: Req) => (push ? push(r) : queue.push(r))

export const notify = (text: string) => new Promise<void>(resolve => enqueue({ kind: 'notify', text, resolve }))
export const ask = (text: string, danger = false) => new Promise<boolean>(resolve => enqueue({ kind: 'ask', text, danger, resolve }))
export const askDate = (text: string, value: string) =>
  new Promise<string | null>(resolve => enqueue({ kind: 'date', text, value, resolve }))

export function DialogHost() {
  const [items, setItems] = useState<Req[]>([])
  const [date, setDate] = useState('')
  const okRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    push = r => setItems(xs => [...xs, r])
    if (queue.length) setItems(queue.splice(0))
    return () => { push = null }
  }, [])
  const cur = items[0]
  useEffect(() => { if (cur?.kind === 'date') setDate(cur.value); okRef.current?.focus() }, [cur])
  if (!cur) return null
  const close = () => setItems(xs => xs.slice(1))
  const cancel = () => {
    if (cur.kind === 'ask') cur.resolve(false)
    else if (cur.kind === 'date') cur.resolve(null)
    else cur.resolve()
    close()
  }
  const ok = () => {
    if (cur.kind === 'ask') cur.resolve(true)
    else if (cur.kind === 'date') cur.resolve(date || null)
    else cur.resolve()
    close()
  }
  return (
    <div className="dialog-back" onClick={cancel} onKeyDown={e => e.key === 'Escape' && cancel()}>
      <div className="dialog card stack" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <p>{cur.text}</p>
        {cur.kind === 'date' && <input id="dialog-date" type="date" value={date} onChange={e => setDate(e.target.value)} />}
        <div className="row end">
          {cur.kind !== 'notify' && <button className="btn ghost" onClick={cancel}>İmtina</button>}
          <button ref={okRef} className={`btn ${cur.kind === 'ask' && cur.danger ? 'danger' : 'primary'}`} onClick={ok}>
            {cur.kind === 'notify' ? 'Oldu' : 'Bəli'}
          </button>
        </div>
      </div>
    </div>
  )
}
