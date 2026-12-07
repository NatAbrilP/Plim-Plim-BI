function SelectField({ label, value, onChange, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-plim-blue focus:ring-2 focus:ring-plim-blue/20"
        >
          {children}
        </select>
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </label>
  )
}

export function Filters({ filters, model, onChange, onReset }) {
  const hasFilters = filters.scenario !== 'all' || filters.channel !== 'all' || filters.age !== 'all'

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.5)] sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-plim-green opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-plim-green" />
          </span>
          <div>
            <h2 className="text-sm font-black uppercase tracking-[0.18em] text-slate-700">Segmentación en vivo</h2>
            <p className="text-xs text-slate-400">Los KPIs, gráficos y promos se recalculan al instante.</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:w-[760px]">
          <SelectField label="Escenario" value={filters.scenario} onChange={(event) => onChange('scenario', event.target.value)}>
            <option value="all">Todos los escenarios</option>
            {model.eventOptions.map((event) => (
              <option key={event.id} value={event.id}>
                {event.code}) {event.name}
              </option>
            ))}
          </SelectField>

          <SelectField label="Canal" value={filters.channel} onChange={(event) => onChange('channel', event.target.value)}>
            <option value="all">Todos los canales</option>
            {model.channels.map((channel) => (
              <option key={channel.canal_id} value={String(channel.canal_id)}>
                {channel.nombre_canal}
              </option>
            ))}
          </SelectField>

          <SelectField label="Edad" value={filters.age} onChange={(event) => onChange('age', event.target.value)}>
            <option value="all">Todas las edades</option>
            {model.ageOptions.map((age) => (
              <option key={age} value={age}>
                {age}
              </option>
            ))}
          </SelectField>

          <button
            type="button"
            onClick={onReset}
            disabled={!hasFilters}
            className="mt-auto inline-flex h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-white disabled:cursor-default disabled:opacity-45"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Limpiar
          </button>
        </div>
      </div>
    </section>
  )
}
