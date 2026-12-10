import { SECTIONS } from '../config/sections'

export function OfficeModeBar({ activeSection, paused, progress, onPause, onPrev, onNext, onExit }) {
  const remaining = Math.max(0, Math.ceil((100 - progress) / 10))

  return (
    <div className="group pointer-events-none fixed bottom-0 left-1/2 z-[60] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2">
      <div className="absolute bottom-full left-0 right-0 translate-y-2 opacity-0 transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div className="surface-raised rounded-2xl px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="pulse-dot h-2 w-2 shrink-0 rounded-full bg-[var(--success)]" />
              <p className="truncate text-[0.84rem] font-bold text-strong">
                Modo oficina · {activeSection + 1}/{SECTIONS.length} · {SECTIONS[activeSection].title}
                <span className="ml-1.5 text-[0.74rem] font-semibold text-faint">{paused ? 'Pausado' : `${remaining}s`}</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={onPause} className="btn !px-2 !py-1.5 !text-[0.74rem]">
                {paused ? 'Reanudar' : 'Pausar'}
              </button>
              <button type="button" onClick={onPrev} className="btn !px-2 !py-1.5 !text-[0.74rem]">Anterior</button>
              <button type="button" onClick={onNext} className="btn !px-2 !py-1.5 !text-[0.74rem]">Siguiente</button>
              <button type="button" onClick={onExit} className="btn !px-2 !py-1.5 !text-[0.74rem]">Salir</button>
            </div>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--surface-soft)]">
            <span className={`block h-full rounded-full transition-[width] duration-100 ease-linear ${paused ? 'bg-[var(--warning)]/50' : 'bg-[var(--accent)]'}`} style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-1.5 flex gap-1">
            {SECTIONS.map((section, index) => (
              <span key={section.id} className="h-1 flex-1 rounded-full" style={{ backgroundColor: index === activeSection ? 'var(--accent)' : 'var(--border)' }} />
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          aria-label="Mostrar barra de Modo oficina"
          className="pointer-events-auto flex h-5 items-center gap-1 rounded-t-lg border border-b-0 border-[var(--border)] bg-[var(--surface-raised)] px-2.5 text-[0.58rem] font-black uppercase tracking-[0.16em] text-faint shadow-[0_-4px_16px_-8px_rgba(0,0,0,0.5)] backdrop-blur transition hover:text-[var(--accent)] focus-visible:text-[var(--accent)]"
        >
          <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 transition-transform group-hover:-translate-y-0.5 group-focus-within:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg>
          Modo oficina
        </button>
      </div>
    </div>
  )
}
