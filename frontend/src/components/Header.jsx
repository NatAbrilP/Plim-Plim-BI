import { useState } from 'react'
import { FILTER_DEFINITIONS } from '../config/sections'
import { formatDateTime } from '../lib/format'

function FilterField({ label, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">{label}</span>
      {children}
    </label>
  )
}

const inputClass = 'w-full appearance-none rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold text-slate-600 outline-none transition focus:border-plim-blue focus:ring-2 focus:ring-plim-blue/15'

export function Header({ filters, filterOptions, onFilterChange, onExport, lastUpdate, officeMode, onToggleOffice, onToggleSidebar }) {
  const [filtersOpen, setFiltersOpen] = useState(() => (typeof window === 'undefined' ? true : window.matchMedia('(min-width: 768px)').matches))

  return (
    <header className="relative z-30 border-b border-blue-200/70 bg-white/95 backdrop-blur-xl">
      <div className="px-3 pt-3 sm:px-4 lg:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={onToggleSidebar} aria-label="Abrir secciones" className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-plim-blue hover:text-plim-blue lg:hidden">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-plim-blue">Retail intelligence</p>
              <h1 className="truncate text-xl font-black tracking-tight text-slate-900 sm:text-2xl">Tablero Plim Plim</h1>
              <p className="mt-0.5 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-bold uppercase tracking-[0.1em] text-amber-600">Datos ficticios de demostración</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="mr-1 hidden text-right sm:block">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Última actualización</p>
              <p className="text-sm font-semibold text-slate-700">{formatDateTime(lastUpdate)}</p>
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen((current) => !current)}
              aria-expanded={filtersOpen}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-bold transition ${filtersOpen ? 'border-plim-blue bg-blue-50 text-plim-blue' : 'border-slate-200 bg-white text-slate-600 hover:border-plim-blue hover:text-plim-blue'}`}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />
              </svg>
              Filtros
              <svg viewBox="0 0 24 24" className={`h-3 w-3 transition ${filtersOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition hover:border-plim-blue hover:text-plim-blue"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
              </svg>
              Exportar
            </button>
            <button
              type="button"
              onClick={onToggleOffice}
              aria-pressed={officeMode}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition ${officeMode ? 'bg-plim-red text-white shadow-lg shadow-red-900/15' : 'bg-plim-blue text-white shadow-lg shadow-blue-900/15 hover:bg-[#0065b7]'}`}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {officeMode ? <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></> : <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M8 4v16M16 4v16" /></>}
              </svg>
              {officeMode ? 'Modo Oficina activo' : 'Modo Oficina'}
            </button>
          </div>
        </div>

        <div className={`${filtersOpen ? 'grid' : 'hidden'} w-full max-w-full min-w-0 gap-2 overflow-x-auto border-t border-blue-100 py-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-7`}>
          <FilterField label="Fecha">
            <input type="date" value={filters.fecha} onChange={(event) => onFilterChange('fecha', event.target.value)} className={inputClass} />
          </FilterField>
          {FILTER_DEFINITIONS.map((filter) => (
            <FilterField key={filter.key} label={filter.label}>
              <div className="relative">
                <select value={filters[filter.key]} onChange={(event) => onFilterChange(filter.key, event.target.value)} className={`${inputClass} pr-7`}>
                  <option value="all">{filter.allLabel}</option>
                  {(filterOptions[filter.key] || []).map((option) => {
                    const value = option.value ?? option
                    const label = option.label ?? option
                    return <option key={value} value={value}>{label}</option>
                  })}
                </select>
                <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </FilterField>
          ))}
        </div>
      </div>
    </header>
  )
}
