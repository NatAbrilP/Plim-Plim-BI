import { useState } from 'react'
import { getStarProduct } from '../lib/starProduct'
import { formatShortDate } from '../lib/format'

export function LiaAvatar({ className = 'h-11 w-11' }) {
  const [failed, setFailed] = useState(false)

  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`}>
      {failed ? (
        <span className="flex h-full w-full items-center justify-center rounded-full bg-plim-blue text-white shadow-sm">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="7" width="16" height="12" rx="3" /><path d="M12 3v4M9 12h.01M15 12h.01M9 16h6" />
          </svg>
        </span>
      ) : (
        <img src="/lia.png" alt="" aria-hidden="true" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      )}
    </span>
  )
}

function RuleRow({ insight }) {
  return (
    <div className="flex gap-3 px-3 py-2.5">
      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: insight.accent }} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-bold text-slate-800">{insight.scenario}</h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">{insight.age}</span>
          <span className="rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.06em]" style={{ color: insight.accent, backgroundColor: `${insight.accent}18` }}>{insight.tag}</span>
        </div>
        <p className="mt-1 text-sm leading-snug text-slate-500"><span className="font-bold text-slate-700">Señal:</span> {insight.signal}</p>
        <p className="text-sm leading-snug text-slate-500"><span className="font-bold text-slate-700">Acción:</span> {insight.action}</p>
      </div>
      <span className="shrink-0 self-start rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-500">{insight.impact}</span>
    </div>
  )
}

function getActiveFilters(filters = {}) {
  return [
    filters.fecha ? { label: 'Periodo', value: formatShortDate(filters.fecha) } : null,
    filters.edad && filters.edad !== 'all' ? { label: 'Edad', value: filters.edad } : null,
    filters.evento && filters.evento !== 'all' ? { label: 'Evento', value: filters.evento } : null,
    filters.categoria && filters.categoria !== 'all' ? { label: 'Categoría', value: filters.categoria } : null,
    filters.canal && filters.canal !== 'all' ? { label: 'Canal', value: filters.canal } : null,
    filters.producto && filters.producto !== 'all' ? { label: 'Producto', value: filters.producto } : null,
  ].filter(Boolean)
}

function parseAgeRange(label) {
  const plus = label.match(/\+(\d+)/)
  if (plus) return [Number(plus[1]), Infinity]
  const range = label.match(/(\d+)\s*-\s*(\d+)/)
  if (!range) return null
  return [Number(range[1]), Number(range[2])]
}

function matchesAge(insightAge, selectedAge) {
  if (!selectedAge || insightAge === 'Todas las edades') return true
  const selected = parseAgeRange(selectedAge)
  const rule = parseAgeRange(insightAge)
  if (!selected || !rule) return true
  return selected[0] <= rule[1] && selected[1] >= rule[0]
}

function AssistantCard({ filters = {} }) {
  const activeFilters = getActiveFilters(filters)
  const hasActiveFilters = activeFilters.length > 0
  const hasData = Boolean(getStarProduct(filters))
  const filterSummary = activeFilters.map((filter) => `${filter.label}: ${filter.value}`).join(' · ')
  const reading = hasActiveFilters
    ? `Estoy leyendo ${filterSummary}.`
    : 'Vista general del negocio, sin filtros activos.'

  return (
    <article className="flex shrink-0 flex-col rounded-2xl border-2 border-[#EC4899]/30 bg-gradient-to-br from-pink-50 via-white to-blue-50/60 p-4 shadow-md lg:col-span-2">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#EC4899]/10 ring-1 ring-[#EC4899]/20">
            <LiaAvatar className="h-full w-full" />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-black tracking-tight">
              <span className="text-[#0F172A]">Mei-l</span><span className="font-extrabold text-[#EC4899]">IA</span>
            </p>
            <p className="mt-0.5 text-xs font-semibold text-slate-400">Datos ficticios · Entorno de demostración</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-black uppercase tracking-[0.08em] text-amber-600">IA pendiente</span>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-3">
        <div className="w-full">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Esto es lo que estoy viendo</p>
          <p className="mt-1 text-sm font-semibold text-slate-600">Mi lectura del negocio:</p>
        </div>

        <div className="w-full rounded-r-2xl border-l-4 border-[#EC4899] bg-white/80 px-4 py-3.5 text-left">
          <p className="w-full text-[15px] leading-relaxed text-slate-600">{reading}</p>
          <p className="mt-1.5 w-full text-[15px] leading-relaxed text-slate-600">Estoy revisando margen mínimo, rentabilidad y logística para ver dónde conviene actuar sin perder ganancia.</p>
          {hasActiveFilters && !hasData ? (
            <p className="mt-2 text-sm font-semibold text-plim-red">Sin datos suficientes para ese recorte; ampliá los filtros para completar la lectura.</p>
          ) : null}
        </div>
      </div>
    </article>
  )

}

export function InsightCards({ insights, filters }) {
  const assistant = insights.find((insight) => insight.assistant)
  const rules = insights.filter((insight) => !insight.assistant)
  const activeFilters = getActiveFilters(filters)
  const selectedAge = filters.edad && filters.edad !== 'all' ? filters.edad : ''
  const visibleRules = rules.filter((insight) => matchesAge(insight.age, selectedAge))
  const context = activeFilters.length
    ? activeFilters.map((filter) => `${filter.label}: ${filter.value}`).join(' · ')
    : 'Vista general sin filtros activos'

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {assistant ? <AssistantCard key={assistant.scenario} filters={filters} /> : null}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white">
        <div className="shrink-0 border-b border-slate-100 px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-500">Sugerencias alineadas a Mei-lIA</p>
            <span className="rounded-full bg-pink-50 px-2 py-0.5 text-[10px] font-bold text-[#EC4899]">Margen bajo · Reposición · Combos/rotación/logística</span>
          </div>
          <p className="mt-1 text-[11px] font-semibold text-slate-400">{context}</p>
        </div>
        <div className="max-h-52 min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto">
          {visibleRules.map((insight) => <RuleRow key={`${insight.tag}-${insight.scenario}`} insight={insight} />)}
          {!visibleRules.length ? (
            <p className="px-3 py-4 text-sm font-semibold text-slate-400">Sin sugerencias para ese recorte; ampliá los filtros para ver la lectura completa.</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
