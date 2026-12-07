import { formatCompactCurrency, formatNumber, formatPercent, formatShortDate } from '../lib/format'

const AGE_COLORS = ['#E61C24', '#FFB800', '#6CB33F', '#0072CE', '#7C3AED']

export function Panel({ title, subtitle, action, className = '', children }) {
  return (
    <section className={`rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_-35px_rgba(15,23,42,0.55)] sm:p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-black uppercase tracking-[0.16em] text-slate-700">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function EmptyChart({ label = 'Sin datos para los filtros seleccionados' }) {
  return (
    <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-300 shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 5-6" />
        </svg>
      </span>
      <p className="max-w-xs text-xs font-medium text-slate-400">{label}</p>
    </div>
  )
}

export function RevenueTrend({ trend }) {
  if (!trend.length) return <EmptyChart />

  const width = 700
  const height = 250
  const padding = { top: 18, right: 14, bottom: 34, left: 60 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom
  const rawMax = Math.max(...trend.map((item) => item.revenue), 1)
  const magnitude = 10 ** Math.floor(Math.log10(rawMax))
  const maxValue = Math.ceil(rawMax / (magnitude / 2)) * (magnitude / 2)
  const step = trend.length > 1 ? innerWidth / (trend.length - 1) : 0
  const x = (index) => (trend.length > 1 ? padding.left + index * step : padding.left + innerWidth / 2)
  const y = (value) => padding.top + innerHeight - (value / maxValue) * innerHeight
  const points = trend.map((item, index) => ({ ...item, x: x(index), y: y(item.revenue) }))
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`).join(' ')
  const areaPath = `${linePath} L${points[points.length - 1].x},${padding.top + innerHeight} L${points[0].x},${padding.top + innerHeight} Z`
  const bestDay = trend.reduce((best, item) => (item.revenue > best.revenue ? item : best), trend[0])
  const ticks = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div>
      <div className="mb-1 flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Mejor día</p>
          <p className="text-sm font-bold text-slate-700">{formatShortDate(bestDay.date)} · {formatCompactCurrency(bestDay.revenue)}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Días con venta</p>
          <p className="text-sm font-bold text-slate-700">{formatNumber(trend.length)}</p>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full" role="img" aria-label="Evolución de facturación por día">
        <defs>
          <linearGradient id="trend-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0072CE" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0072CE" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {ticks.map((tick) => {
          const tickY = padding.top + innerHeight * (1 - tick)
          return (
            <g key={tick}>
              <line x1={padding.left} x2={width - padding.right} y1={tickY} y2={tickY} stroke="#E2E8F0" strokeDasharray="3 5" />
              <text x={padding.left - 8} y={tickY + 4} textAnchor="end" className="fill-slate-400 text-[10px]">{formatCompactCurrency(maxValue * tick)}</text>
            </g>
          )
        })}
        <path d={areaPath} fill="url(#trend-area)" />
        <path d={linePath} fill="none" stroke="#0072CE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => (
          <g key={point.date}>
            <circle cx={point.x} cy={point.y} r="4.5" fill="#FFFFFF" stroke="#0072CE" strokeWidth="2.5">
              <title>{`${formatShortDate(point.date)}: ${formatCompactCurrency(point.revenue)} · ${formatNumber(point.units)} u.`}</title>
            </circle>
            <text x={point.x} y={height - 10} textAnchor="middle" className="fill-slate-400 text-[10px]">{formatShortDate(point.date)}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

export function AgeMix({ ageMix }) {
  const total = ageMix.reduce((acc, item) => acc + item.revenue, 0)
  if (total <= 0) return <EmptyChart />

  return (
    <div className="space-y-3.5">
      {ageMix.map((item, index) => (
        <div key={item.age}>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-600">{item.age}</span>
            <span className="font-semibold tabular-nums text-slate-500">{formatPercent(item.share)}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(item.share, item.share > 0 ? 1.5 : 0)}%`, backgroundColor: AGE_COLORS[index % AGE_COLORS.length] }} />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>{formatCompactCurrency(item.revenue)}</span>
            <span>{formatNumber(item.units)} u.</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ScenarioComparison({ scenarios }) {
  if (!scenarios.length) return <EmptyChart label="Sin escenarios activos para mostrar" />

  return (
    <div className="space-y-2.5">
      {scenarios.map((scenario) => {
        const width = Math.min(100, Math.max(scenario.compliance, scenario.compliance > 0 ? 1.5 : 0))
        return (
          <div
            key={scenario.id}
            className={`rounded-2xl border p-2.5 transition ${scenario.selected ? 'border-plim-blue/40 bg-blue-50/60' : scenario.inScope ? 'border-slate-100 bg-slate-50/50' : 'border-transparent bg-slate-50/30 opacity-55'}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-black uppercase ${scenario.selected ? 'bg-plim-blue text-white' : 'bg-white text-slate-500 ring-1 ring-slate-200'}`}>{scenario.code}</span>
                <p className="truncate text-xs font-bold text-slate-700">{scenario.name}</p>
              </div>
              <span className="shrink-0 text-xs font-black tabular-nums text-slate-700">{formatPercent(scenario.compliance)}</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white ring-1 ring-slate-200/70">
                <div className={`h-full rounded-full ${scenario.selected ? 'bg-plim-blue' : 'bg-slate-400'}`} style={{ width: `${width}%` }} />
              </div>
              <span className="w-[74px] text-right text-[10px] font-semibold text-slate-400">{formatCompactCurrency(scenario.revenue)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
              <span>{scenario.channelName}</span>
              <span>{formatNumber(scenario.units)} u. · margen {formatPercent(scenario.margin)}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function TopProducts({ products }) {
  if (!products.length) return <EmptyChart />

  const max = Math.max(...products.map((product) => product.revenue), 1)
  return (
    <div className="space-y-3">
      {products.map((product, index) => (
        <div key={product.id} className="grid grid-cols-[22px_minmax(0,1fr)_92px] items-center gap-2.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-slate-100 text-[10px] font-black text-slate-500">{index + 1}</span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-xs font-bold text-slate-700">{product.nombre}</p>
              <span className="shrink-0 rounded-full bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold text-plim-blue">{product.edad}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-plim-blue to-[#38a3ef]" style={{ width: `${Math.max((product.revenue / max) * 100, 1.5)}%` }} />
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-black tabular-nums text-slate-700">{formatCompactCurrency(product.revenue)}</p>
            <p className="text-[10px] text-slate-400">{formatNumber(product.units)} u.</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export function InventoryActions({ groups }) {
  const total = groups.reduce((acc, group) => acc + group.count, 0)
  if (total <= 0) return <EmptyChart />

  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
        {groups.filter((group) => group.count > 0).map((group) => (
          <div key={group.key} className="h-full transition-all duration-700" style={{ width: `${(group.count / total) * 100}%`, backgroundColor: group.color }} title={`${group.label}: ${group.count}`} />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-5">
        {groups.map((group) => (
          <div key={group.key} className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: group.color }} />
            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold text-slate-400">{group.label}</p>
              <p className="text-xs font-black text-slate-700">{formatNumber(group.count)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
