import { useState } from 'react'
import { SECTIONS } from '../config/sections'

const LOGO_CANDIDATES = ['/logo.png', '/logo.jpg', '/logo.jpeg', '/logo.webp', '/logo.svg']

function SidebarLogo() {
  const [logoIndex, setLogoIndex] = useState(0)
  const failed = logoIndex >= LOGO_CANDIDATES.length

  return (
    <div className="flex justify-center border-b border-blue-100 px-3 py-3">
      <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        {!failed ? (
          <img src={LOGO_CANDIDATES[logoIndex]} alt="Plim Plim" className="h-full w-full object-contain p-1" onError={() => setLogoIndex((current) => current + 1)} />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-plim-blue to-[#0059a8] text-lg font-black tracking-tighter text-white">
            PP
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-plim-yellow" />
            <span className="absolute bottom-2 left-2 h-1.5 w-1.5 rounded-full bg-plim-red" />
            <span className="absolute bottom-2.5 right-2 h-1.5 w-1.5 rounded-full bg-plim-green" />
          </div>
        )}
      </div>
    </div>
  )
}

export function SectionSidebar({ activeSection, onSelect, open, onClose }) {
  const [sectionsOpen, setSectionsOpen] = useState(true)

  return (
    <>
      <button
        type="button"
        aria-label="Cerrar menú de secciones"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-sm transition lg:hidden ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-blue-100 bg-white shadow-2xl transition-transform duration-300 lg:static lg:z-auto lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarLogo />
        <div className="mx-3 mt-4 flex items-center justify-between border-b border-blue-100 pb-3 pt-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-plim-blue">Secciones</p>
            <p className="text-sm font-semibold text-slate-400">{SECTIONS.length} vistas del tablero</p>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setSectionsOpen((current) => !current)} title="Secciones" aria-label="Secciones" aria-expanded={sectionsOpen} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-plim-blue">
              <svg viewBox="0 0 24 24" className={`h-4 w-4 transition-transform ${sectionsOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
            <button type="button" onClick={onClose} aria-label="Cerrar secciones" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-plim-blue lg:hidden">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        {sectionsOpen ? (
        <nav className="flex-1 space-y-1.5 overflow-y-auto p-3">
          {SECTIONS.map((section, index) => {
            const active = index === activeSection
            const darkText = section.accent === '#FFD200'
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelect(index)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${active ? 'text-white shadow-sm' : 'border-transparent text-slate-600 hover:bg-blue-50 hover:text-plim-blue'}`}
                style={active ? { backgroundColor: section.accent, borderColor: section.accent, color: darkText ? '#0f172a' : '#ffffff' } : undefined}
              >
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-black ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{section.code}</span>
                <span className="min-w-0 text-sm font-bold leading-tight">{section.title}</span>
              </button>
            )
          })}
        </nav>
        ) : null}

        <div className="border-t border-blue-100 p-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Contenedores listos para API / Plotly</p>
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-amber-500">Datos ficticios de demostración</p>
        </div>
      </aside>
    </>
  )
}
