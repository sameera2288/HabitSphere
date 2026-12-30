import { useEffect, useId, useRef } from 'react'
import { ArrowUpRight, Circle, Flame, X } from 'lucide-react'

export function IconTile({ icon: Icon, color = '#8d73e8', size = 42 }) {
  return (
    <span className="icon-tile" style={{ '--tile-color': color, width: size, height: size }}>
      <Icon size={size * 0.46} strokeWidth={1.9} />
    </span>
  )
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button className={`button button-${variant} ${className}`} {...props}>
      {children}
    </button>
  )
}

export function Card({ children, className = '', ...props }) {
  return (
    <section className={`card ${className}`} {...props}>
      {children}
    </section>
  )
}

export function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function ProgressBar({ value, color = '#8b70e8' }) {
  return (
    <div className="progress-track">
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  )
}

export function EmptyState({ icon: Icon = Circle, title, text, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={23} />
      </span>
      <strong>{title}</strong>
      <p>{text}</p>
      {action}
    </div>
  )
}

export function StatCard({ label, value, note, icon: Icon, color, trend }) {
  return (
    <Card className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${color}-bg`}>
          <Icon size={17} />
        </span>
      </div>
      <div className="stat-number">{value}</div>
      <div className="stat-note">{note}</div>
      <div className={`stat-trend ${color}-text`}>
        {color === 'orange' ? <Flame size={13} /> : <ArrowUpRight size={14} />} {trend}
      </div>
    </Card>
  )
}

export function Modal({ title, onClose, children }) {
  const titleId = useId()
  const dialogRef = useRef(null)
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handle = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handle)
    if (dialogRef.current && !dialogRef.current.contains(document.activeElement)) dialogRef.current.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handle)
    }
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-button" aria-label="Close modal" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
