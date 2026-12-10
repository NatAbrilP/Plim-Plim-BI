import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LiaAvatar } from './InsightCards'

const CLOUD_WIDTH = 288
const VIEWPORT_MARGIN = 10

export function MetricTooltip({ label, text, children, className = '' }) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState(null)
  const triggerRef = useRef(null)
  const hideTimer = useRef(null)
  const id = useId()

  const clearHide = () => {
    if (hideTimer.current) {
      window.clearTimeout(hideTimer.current)
      hideTimer.current = null
    }
  }

  const scheduleHide = () => {
    clearHide()
    hideTimer.current = window.setTimeout(() => setOpen(false), 140)
  }

  const updatePosition = () => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const width = Math.min(CLOUD_WIDTH, window.innerWidth - VIEWPORT_MARGIN * 2)
    const left = Math.max(VIEWPORT_MARGIN, Math.min(rect.left, window.innerWidth - width - VIEWPORT_MARGIN))
    const spaceBelow = window.innerHeight - rect.bottom
    const top = spaceBelow < 190 ? Math.max(VIEWPORT_MARGIN, rect.top - 186) : rect.bottom + 10
    setCoords({ top, left, width })
  }

  const show = () => {
    clearHide()
    updatePosition()
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return undefined
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('keydown', handleKey)
    }
  }, [open])

  useEffect(() => () => clearHide(), [])

  return (
    <span
      ref={triggerRef}
      className={`relative inline-flex items-center gap-1.5 ${className}`}
      onMouseEnter={show}
      onMouseLeave={scheduleHide}
    >
      {children ?? <span>{label}</span>}
      <button
        type="button"
        aria-label={`Qué significa ${label}`}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onFocus={show}
        onBlur={scheduleHide}
        onClick={() => (open ? setOpen(false) : show())}
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-faint)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
      >
        <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.5 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.6 8.6 4.5 4.5 0 0 1 17 18h-1" />
          <path d="M12 12v6" /><path d="m9.5 15.5 2.5-3 2.5 3" />
        </svg>
      </button>
      {open && typeof document !== 'undefined' ? createPortal(
        <span
          id={id}
          role="tooltip"
          className="mei-cloud mei-cloud-portal"
          style={coords ?? { top: -9999, left: -9999, visibility: 'hidden' }}
          onMouseEnter={clearHide}
          onMouseLeave={scheduleHide}
        >
          <LiaAvatar className="h-7 w-7 shrink-0 ring-1 ring-[var(--accent-border)]" />
          <span className="min-w-0">
            <span className="block text-[0.68rem] font-black uppercase tracking-[0.14em] text-[var(--pink)]">Mei lIA</span>
            {String(text).split(/\n|\\n/).map((line, index) => (
              <span key={index} className={`mt-0.5 block ${index === 0 ? 'text-[var(--text)]' : 'text-[0.76rem] text-faint'}`}>{line}</span>
            ))}
          </span>
        </span>,
        document.body,
      ) : null}
    </span>
  )
}
