import { InsightCards } from './InsightCards'
import { StarProductCard } from './StarProductCard'

function PlotlySlot({ slot, accent }) {
  return (
    <div
      id={`plotly-${slot.id}`}
      data-plotly-slot={slot.id}
      className="flex h-full min-h-[90px] flex-col items-center justify-center rounded-2xl border border-dashed border-blue-200 bg-blue-50/40 px-4 py-3 text-center"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200" style={{ color: accent }}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v18h18" /><path d="m7 14 4-4 3 3 5-6" />
        </svg>
      </span>
      <p className="mt-2 text-sm font-bold text-slate-600">{slot.title}</p>
      <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Slot Plotly · {slot.id}</p>
      <span className="mt-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-400 ring-1 ring-slate-200">Sin datos suficientes</span>
    </div>
  )
}

export function SectionCard({ section, index, active, officeMode, filters }) {
  const highlighted = officeMode && active

  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border bg-white p-4 shadow-[0_22px_50px_-38px_rgba(0,72,140,0.5)] transition duration-300 sm:p-5 2xl:p-6 ${highlighted ? 'border-transparent' : 'border-blue-100'} ${officeMode && !active ? 'opacity-55' : 'opacity-100'}`}
      style={highlighted ? { boxShadow: `0 0 0 2px ${section.accent}66, 0 22px 50px -32px ${section.accent}99` } : undefined}
    >
      <div className="flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black" style={{ backgroundColor: section.accent, color: section.accent === '#FFD200' ? '#0f172a' : '#ffffff' }}>
            {section.code}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={`${section.id}-title`} className="text-lg font-black tracking-tight text-slate-900 sm:text-xl">{section.title}</h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-black uppercase tracking-[0.1em] text-slate-500">Sección {index + 1}</span>
            </div>
            <p className="mt-0.5 text-sm text-slate-400">{section.subtitle}</p>
          </div>
        </div>
        <span className={`shrink-0 self-start rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] ${section.insights ? 'border-blue-200 bg-blue-50 text-plim-blue' : 'border-amber-200 bg-amber-50 text-amber-600'}`}>
          {section.insights ? 'Ejemplos demostrativos' : 'Sin datos suficientes'}
        </span>
      </div>

      <div className={`mt-3 grid grid-cols-2 gap-2 ${section.kpis.length > 2 ? 'lg:grid-cols-4' : 'lg:grid-cols-2'}`}>
        {section.kpis.map((kpi) => (
          <div key={kpi} className="rounded-2xl border border-blue-100 bg-blue-50/40 px-3.5 py-2.5">
            <p className="truncate text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{kpi}</p>
            <p className="mt-0.5 text-3xl font-black tracking-tight text-slate-300">—</p>
            <p className="text-xs font-semibold text-slate-400">Sin datos</p>
          </div>
        ))}
      </div>

      {section.showStarProduct ? <StarProductCard filters={filters} /> : null}

      {section.insights ? (
        <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-amber-700">Datos ficticios de demostración · insights de ejemplo</p>
            <p className="text-xs font-semibold text-amber-600">Las reglas se validarán con datos reales al conectar la fuente.</p>
          </div>
          <InsightCards insights={section.insights} filters={filters} />
          <div className="grid shrink-0 gap-2 lg:grid-cols-2">
            {section.charts.map((slot) => <PlotlySlot key={slot.id} slot={slot} accent={section.accent} />)}
          </div>
        </div>
      ) : (
        <div className="mt-3 grid min-h-0 flex-1 gap-2 lg:grid-cols-2 lg:grid-rows-1">
          {section.charts.map((slot) => <PlotlySlot key={slot.id} slot={slot} accent={section.accent} />)}
        </div>
      )}
    </section>
  )
}
