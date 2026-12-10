import { useState } from 'react'
import { FILTER_DEFINITIONS } from '../config/sections'
import { useTheme } from '../context/ThemeContext'
import { formatShortDate } from '../lib/format'

function FilterField({ label, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="truncate text-[0.63rem] font-bold uppercase tracking-[0.14em] text-faint">{label}</span>
      {children}
    </label>
  )
}

export function Header({
  filters,
  filterOptions,
  onFilterChange,
  onClearFilters,
  onExport,
  officeMode,
  onToggleOffice,
  onToggleSidebar,
  onToggleMei,
  meiOpen,
  search,
  onSearchChange,
  dateRange,
}) {
  const [filtersOpen, setFiltersOpen] = useState(() => (typeof window === 'undefined' ? true : window.matchMedia('(min-width: 768px) and (min-height: 900px)').matches))
  const { isDark, setTheme } = useTheme()
  const activeFilterCount = Object.entries(filters).filter(([, value]) => value && value !== 'all').length
  const rangeLabel = dateRange?.from ? `${formatShortDate(dateRange.from)} – ${formatShortDate(dateRange.to)}` : 'Sin rango'

  return (
    <header className="relative z-30 shrink-0 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur-xl">
      <div className="px-3 pt-2 sm:px-4 lg:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <div className="flex min-w-0 items-center gap-2">
            <button type="button" onClick={onToggleSidebar} aria-label="Abrir navegación" className="icon-btn !h-8 !w-8 lg:hidden">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-black tracking-tight text-strong sm:text-lg 2xl:text-xl">Plim Plim · Retail Intelligence</h1>
              <p className="hide-short mt-0.5 truncate text-[0.76rem] font-medium text-muted">Monitoreo de Ventas, Logística y Performance Comercial</p>
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-1.5 min-[1900px]:flex">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-faint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" /></svg>
              <div className="leading-tight">
                <p className="text-[0.63rem] font-bold uppercase tracking-[0.14em] text-faint">Rango</p>
                <p className="text-[0.80rem] font-bold text-strong">{rangeLabel}</p>
              </div>
            </div>

            <label className="relative flex min-w-[8.5rem] flex-1 items-center sm:flex-none">
              <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-faint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
              <input
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Buscar producto…"
                aria-label="Buscar producto"
                className="field !py-1.5 !pl-8 !text-[0.82rem] sm:w-40 xl:w-48"
              />
            </label>

            <div className="theme-switch" role="group" aria-label="Tema de la interfaz">
              <button type="button" aria-pressed={isDark} onClick={() => setTheme('dark')} title="Modo oscuro">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" /></svg>
                <span className="hidden min-[1900px]:inline">Oscuro</span>
              </button>
              <button type="button" aria-pressed={!isDark} onClick={() => setTheme('light')} title="Modo claro">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
                <span className="hidden min-[1900px]:inline">Claro</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleMei}
              aria-pressed={meiOpen}
              className={`btn ${meiOpen ? 'chip-accent' : ''} !px-2.5`}
              title="Alternar Mei-LIA"
              aria-label={meiOpen ? 'Cerrar Mei-LIA' : 'Abrir Mei-LIA'}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="3" /><path d="M12 3v4M9 12h.01M15 12h.01M9 16h6" /></svg>
              <span className="hidden sm:inline">Mei-L<span className="text-[var(--pink)]">IA</span></span>
            </button>

            <button
              type="button"
              onClick={onToggleOffice}
              aria-pressed={officeMode}
              className={`btn ${officeMode ? 'btn-primary' : ''} !px-2.5`}
              title={officeMode ? 'Salir de Modo oficina' : 'Activar Modo oficina'}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {officeMode ? <><path d="M9 3H5a2 2 0 0 0-2 2v4M15 3h4a2 2 0 0 1 2 2v4M9 21H5a2 2 0 0 1-2-2v-4M15 21h4a2 2 0 0 0 2-2v-4" /></> : <><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" /></>}
              </svg>
              <span className="hidden min-[1900px]:inline">{officeMode ? 'Salir oficina' : 'Modo oficina'}</span>
            </button>

            <button
              type="button"
              onClick={() => setFiltersOpen((current) => !current)}
              aria-expanded={filtersOpen}
              className={`btn !px-2.5 ${filtersOpen ? 'chip-accent' : ''}`}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" /></svg>
              <span className="hidden min-[1900px]:inline">Filtros</span>
              {activeFilterCount > 0 ? <span className="rounded-full bg-[var(--accent)] px-1.5 text-[0.68rem] font-black text-white">{activeFilterCount}</span> : null}
            </button>

            <button type="button" onClick={onExport} className="btn !px-2.5" title="Exportar">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>
              <span className="hidden">Exportar</span>
            </button>

            <button type="button" onClick={onClearFilters} disabled={activeFilterCount === 0} className="btn !px-2.5" title="Limpiar filtros">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
              <span className="hidden">Limpiar</span>
            </button>
          </div>
        </div>

        <div className={`${filtersOpen ? 'grid' : 'hidden'} w-full min-w-0 grid-cols-1 gap-1.5 border-t border-[var(--border)] py-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7`}>
          {FILTER_DEFINITIONS.map((filter) => {
            const config = filterOptions?.[filter.key] || { options: [] }
            const disabled = Boolean(config.disabled)
            const values = disabled ? [] : (config.options || [])
            const allLabel = disabled ? config.emptyLabel : filter.allLabel
            return (
              <FilterField key={filter.key} label={filter.label}>
                <div className="relative">
                  <select
                    value={disabled ? 'all' : (filters[filter.key] || 'all')}
                    onChange={(event) => onFilterChange(filter.key, event.target.value)}
                    disabled={disabled}
                    className="field cursor-pointer !py-1.5 pr-7 !text-[0.82rem]"
                    title={disabled ? config.emptyLabel : undefined}
                  >
                    <option value="all">{allLabel}</option>
                    {values.map((option) => {
                      const value = option.value ?? option
                      const label = option.label ?? option
                      return <option key={value} value={value}>{label}</option>
                    })}
                  </select>
                  <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </div>
              </FilterField>
            )
          })}
        </div>
      </div>
    </header>
  )
}
