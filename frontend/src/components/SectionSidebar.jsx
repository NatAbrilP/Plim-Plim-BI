import { useState } from 'react'
import { SECTIONS } from '../config/sections'

const LOGO_CANDIDATES = ['/logo.png', '/logo.jpg', '/logo.jpeg', '/logo.webp', '/logo.svg']

function SidebarLogo({ collapsed }) {
  const [logoIndex, setLogoIndex] = useState(0)
  const failed = logoIndex >= LOGO_CANDIDATES.length

  return (
    <div className={`flex items-center gap-2.5 border-b border-[var(--border)] px-3 py-3 ${collapsed ? 'lg:justify-center' : ''}`}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]">
        {!failed ? (
          <img src={LOGO_CANDIDATES[logoIndex]} alt="Plim Plim" className="h-full w-full object-contain p-1" onError={() => setLogoIndex((current) => current + 1)} />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--accent)] to-[var(--accent-strong)] text-sm font-black tracking-tighter text-white">
            PP
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
            <span className="absolute bottom-1.5 left-1.5 h-1 w-1 rounded-full bg-[var(--pink)]" />
          </div>
        )}
      </div>
      <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
        <p className="truncate text-sm font-black tracking-tight text-strong">Plim Plim</p>
        <p className="truncate text-[0.70rem] font-bold uppercase tracking-[0.12em] text-faint">Retail Intelligence</p>
      </div>
    </div>
  )
}

export function SectionSidebar({ activeSection, onSelect, open, onClose, collapsed, onToggleCollapse }) {
  return (
    <>
      <button
        type="button"
        aria-label="Cerrar menú de navegación"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-sm transition lg:hidden ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-[var(--border)] bg-[var(--surface-raised)] shadow-2xl backdrop-blur-xl transition-[transform,width] duration-300 lg:relative lg:z-auto lg:max-w-none lg:translate-x-0 lg:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? 'lg:w-[76px]' : 'lg:w-[264px]'}`}
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expandir navegación' : 'Colapsar navegación'}
          aria-label={collapsed ? 'Expandir navegación' : 'Colapsar navegación'}
          className="absolute -right-3.5 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-raised)] text-[var(--text-muted)] shadow-md transition hover:border-[var(--accent-border)] hover:text-[var(--accent)] lg:flex"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {collapsed ? <path d="m9 6 6 6-6 6" /> : <path d="m15 6-6 6 6 6" />}
          </svg>
        </button>

        <SidebarLogo collapsed={collapsed} />

        <div className={`flex items-center justify-between px-3 pb-1 pt-3 ${collapsed ? 'lg:hidden' : ''}`}>
          <div>
            <p className="text-[0.66rem] font-black uppercase tracking-[0.18em] accent-text">Secciones</p>
            <p className="text-[0.74rem] font-semibold text-faint">{SECTIONS.length} vistas del tablero</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar navegación" className="icon-btn !h-7 !w-7 lg:hidden">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <nav className={`min-h-0 flex-1 space-y-1 overflow-y-auto p-2.5 ${collapsed ? 'lg:px-1.5' : ''}`}>
          {SECTIONS.map((section, index) => {
            const active = index === activeSection
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelect(index)}
                aria-current={active ? 'page' : undefined}
                title={section.title}
                className={`nav-item ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
                style={active ? {
                  background: `${section.accent}1c`,
                  borderColor: `${section.accent}55`,
                  boxShadow: `inset 2px 0 0 ${section.accent}`,
                  color: 'var(--text-strong)',
                } : undefined}
              >
                <span
                  className="nav-code"
                  style={active ? { background: `${section.accent}26`, borderColor: `${section.accent}66`, color: section.accent } : undefined}
                >
                  {section.code}
                </span>
                <span className={`line-clamp-2 min-w-0 flex-1 text-[0.84rem] font-bold leading-[1.15] ${collapsed ? 'lg:hidden' : ''}`}>{section.title}</span>
                {active ? <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${collapsed ? 'lg:hidden' : ''}`} style={{ backgroundColor: section.accent }} /> : null}
              </button>
            )
          })}
        </nav>

        <div className={`border-t border-[var(--border)] p-3 ${collapsed ? 'lg:px-2 lg:text-center' : ''}`}>
          <p className={`text-[0.66rem] font-black uppercase tracking-[0.14em] text-muted ${collapsed ? 'lg:hidden' : ''}`}>Plim Plim · Retail Intelligence</p>
          <p className={`mt-0.5 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-faint ${collapsed ? 'lg:hidden' : ''}`}>Panel de control</p>
          <span className={`hidden text-[0.68rem] font-black tracking-tight text-faint ${collapsed ? 'lg:inline' : ''}`}>PP</span>
        </div>
      </aside>
    </>
  )
}
