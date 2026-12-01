// Panneau qui monte du bas de l'écran (facile à atteindre au pouce).
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

export default function Sheet({ open, onClose, children, title }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <>
      <div className="sheet-back" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="grab" />
        {title && <h2 style={{ marginBottom: 14 }}>{title}</h2>}
        {children}
      </div>
    </>,
    document.body,
  )
}
