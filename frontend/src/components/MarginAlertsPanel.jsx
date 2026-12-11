import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { MARGIN_THRESHOLD } from '../lib/retailDashboard'
import { useTheme } from '../context/ThemeContext'
import { DashboardPanel, TooltipShell } from './DashboardPanel'
import { formatNullable } from '../lib/dashboardFormat'

function MarginTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  const isAlert = datum.marginPct !== null && datum.marginPct < MARGIN_THRESHOLD
  return (
    <TooltipShell title={datum.category}>
      <p>Margen: <span className="font-bold text-strong">{formatNullable(datum.marginPct, formatPercent, 'Sin costo / No calculado')}</span></p>
      <p>Estado: <span className={isAlert ? 'font-bold text-[var(--danger)]' : 'font-bold text-[var(--success)]'}>{isAlert ? 'Revisión de precio/costo' : 'Sobre el umbral'}</span></p>
    </TooltipShell>
  )
}

export function MarginAlertsPanel({ categories, categoriesWithoutCost, alerts = [], title = 'Alertas de margen (<45%)', subtitle = 'Lectura por categoría contra el umbral mínimo de margen bruto.' }) {
  const { chart } = useTheme()
  const sorted = [...categories].sort((a, b) => {
    if (a.marginPct === null && b.marginPct === null) return 0
    if (a.marginPct === null) return 1
    if (b.marginPct === null) return -1
    return a.marginPct - b.marginPct
  })
  const alertTotal = alerts.length
  return (
    <DashboardPanel
      title={title}
      subtitle={subtitle}
      tooltip="Ayuda a priorizar la rentabilidad por categoría y detectar dónde revisar precio o costo.\n(Cálculo: margen bruto contra el umbral del 45%; las categorías sin costo se listan aparte.)"
      action={(
        <span className={`chip ${alertTotal > 0 ? 'chip-danger' : 'chip-success'}`}>
          {alertTotal > 0 ? `${alertTotal} de ${sorted.length} categorías en alerta` : 'Sin alertas'}
        </span>
      )}
      className="h-full"
    >
      <div className="h-64 min-h-[240px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 46, left: 8, bottom: 4 }}>
            <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.6} horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => `${value}%`} />
            <YAxis type="category" dataKey="category" width={102} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => (value.length > 15 ? `${value.slice(0, 14)}…` : value)} />
            <Tooltip content={<MarginTooltip />} cursor={{ fill: chart.cursor }} />
            <ReferenceLine x={MARGIN_THRESHOLD} stroke={chart.red} strokeDasharray="4 4" label={{ value: '45%', position: 'insideTopRight', fill: chart.red, fontSize: 12.5 }} />
            <Bar dataKey="marginPct" radius={[0, 8, 8, 0]} maxBarSize={18} isAnimationActive={false}>
              {sorted.map((category) => (
                <Cell key={category.category} fill={category.marginPct !== null && category.marginPct < MARGIN_THRESHOLD ? chart.red : chart.green} />
              ))}
              <LabelList dataKey="marginPct" position="right" offset={6} fill={chart.tick} fontSize={11.5} fontWeight={800} formatter={(value) => (value === null || value === undefined ? '' : formatPercent(value))} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 shrink-0 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] px-2 py-1.5">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <p className="text-[0.66rem] font-black uppercase tracking-[0.12em] text-[var(--danger)]">Alertas bajo el umbral</p>
          <span className="shrink-0 rounded-full bg-[var(--surface-raised)] px-2 py-0.5 text-[0.62rem] font-black text-[var(--danger)]">{formatNumber(alertTotal)}</span>
        </div>
        {alertTotal ? (
          <ul className="mt-1 grid max-h-28 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
            {alerts.map((category) => (
              <li key={category.category} className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[var(--surface-raised)] px-2 py-1">
                <div className="min-w-0">
                  <p className="truncate text-[0.7rem] font-bold leading-tight text-strong" title={category.category}>{category.category}</p>
                  <p className="truncate text-[0.62rem] font-semibold text-faint">{formatNumber(category.units)} u. · {formatCurrency(category.revenue)} ventas</p>
                </div>
                <span className="shrink-0 text-[0.72rem] font-black tabular-nums text-[var(--danger)]">{formatPercent(category.marginPct)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-[0.68rem] font-semibold text-faint">Sin categorías con margen bajo el umbral.</p>
        )}
      </div>

      <div className="mt-1.5 flex shrink-0 flex-wrap items-center gap-1 break-words rounded-xl border border-[var(--warning-border)] bg-[var(--warning-soft)] px-2 py-1.5 text-[0.68rem] font-semibold text-[var(--warning)]">
        <span className="font-black">Sin costo / No calculado:</span>
        {categoriesWithoutCost.length ? categoriesWithoutCost.map((category) => (
          <span key={category.category} className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 font-bold" title={`${formatNumber(category.units)} u. · ${formatCurrency(category.revenue)} de ventas`}>
            {category.category}
            <span className="ml-1 opacity-80">{formatNumber(category.units)} u. · {formatCompactCurrency(category.revenue)}</span>
          </span>
        )) : <span>Sin categorías pendientes</span>}
      </div>
    </DashboardPanel>
  )
}
