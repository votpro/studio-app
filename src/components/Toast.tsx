import { useEffect } from 'react'
export default function Toast({ text, onClose }: { text: string | null; onClose: () => void }) {
  useEffect(() => { if (text) { const t = setTimeout(onClose, 3500); return () => clearTimeout(t) } }, [text, onClose])
  return text ? <div className="toast" onClick={onClose}>{text}</div> : null
}
