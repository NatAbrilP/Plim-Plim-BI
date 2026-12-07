import { SECTIONS } from '../config/sections'

export function OfficeModeBar({ activeSection, paused, progress, onPause, onPrev, onNext, onExit }) {
  const remaining = Math.max(0, Math.ceil((100 - progress) / 10))

  return (
    <div className="group fixed bottom-0 left-1/2 z-50 -translate-x-1/2">
      <div className="pointer-events-none absolute bottom-3 left-1/2 w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 translate-y-[calc(100%+1rem)] rounded-2xl border border-slate-700 bg-slate-900/95 px-3 py-2.5 text-white opacity-0 shadow-2xl backdrop-blur transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-plim-yellow" />
            <p className="truncate text-sm font-bold">
              Modo Oficina · {activeSection + 1}/{SECTIONS.length} · {SECTIONS[activeSection].title}
              <span className="ml-1.5 text-xs font-semibold text-white/60">{paused ? 'Pausado' : `${remaining}s`}</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={onPause} className="rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20">
              {paused ? 'Reanudar' : 'Pausar'}
            </button>
            <button type="button" onClick={onPrev} className="rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20">
              Anterior
            </button>
            <button type="button" onClick={onNext} className="rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20">
              Siguiente
            </button>
            <button type="button" onClick={onExit} className="rounded-lg bg-plim-red px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-red-700">
              Salir
            </button>
          </div>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/15">
          <span className={`block h-full rounded-full transition-[width] duration-100 ease-linear ${paused ? 'bg-plim-yellow/50' : 'bg-plim-yellow'}`} style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-1.5 flex gap-1">
          {SECTIONS.map((section, index) => (
            <span key={section.id} className={`h-1 flex-1 rounded-full ${index === activeSection ? 'bg-plim-yellow' : 'bg-white/20'}`} />
          ))}
        </div>
      </div>
      <button type="button" aria-label="Mostrar controles de Modo Oficina" className="flex h-6 w-32 items-center justify-center rounded-t-2xl bg-slate-900/20 backdrop-blur transition hover:bg-slate-900/40">
        <span className="h-1.5 w-12 rounded-full bg-slate-600/70" />
      </button>
    </div>
  )
}
