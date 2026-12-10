import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompactCurrency, formatNumber, formatPercent } from '../lib/format'
import { useTheme } from '../context/ThemeContext'
import { DashboardPanel, TooltipShell } from './DashboardPanel'
import { formatNullable } from '../lib/dashboardFormat'

function CategoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.category}>
      <p>Ventas: <span className="font-bold text-strong">{formatCompactCurrency(datum.revenue)}</span></p>
      <p>Participación: <span className="font-bold text-strong">{formatNullable(datum.sharePct, formatPercent, 'Sin dato')}</span></p>
      <p>Unidades: <span className="font-bold text-strong">{formatNumber(datum.units)}</span></p>
      <p>Margen: <span className="font-bold text-strong">{formatNullable(datum.marginPct, formatPercent, 'Sin costo / No calculado')}</span></p>
    </TooltipShell>
  )
}

export function CategoryPerformanceChart({ categories, className = '' }) {
  const { chart } = useTheme()
  const total = categories.reduce((sum, category) => sum + category.revenue, 0)
  const data = [...categories]
    .sort((a, b) => b.revenue - a.revenue)
    .map((category) => ({ ...category, sharePct: total > 0 ? (category.revenue / total) * 100 : null }))
  const leader = data[0]

  return (
    <DashboardPanel
      title="Ranking de categorías"
      subtitle="Facturación neta ordenada de mayor a menor."
      tooltip="Ordena categorías por ventas y ayuda a decidir dónde concentrar surtido y esfuerzo comercial.\n(Cálculo: facturación neta real por categoría.)"
      action={<span className="chip chip-accent">Mayor a menor</span>}
      className={`h-full ${className}`}
    >
      {data.length ? (
        <div className="min-h-[190px] w-full min-w-0 flex-1 lg:min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
              <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.65} horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} tickFormatter={(value) => formatCompactCurrency(value)} />
              <YAxis type="category" dataKey="category" width={98} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} tickFormatter={(value) => (value.length > 15 ? `${value.slice(0, 14)}…` : value)} />
              <Tooltip content={<CategoryTooltip />} cursor={{ fill: chart.cursor }} />
              <Bar dataKey="revenue" name="Ventas" radius={[0, 8, 8, 0]} maxBarSize={18} isAnimationActive={false}>
                {data.map((category) => (
                  <Cell key={category.category} fill={category.color || chart.blue} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="empty-state min-h-[190px] flex-1 lg:min-h-0">Sin categorías para los filtros seleccionados.</div>
      )}
      <p className="hide-short mt-1 text-[0.70rem] font-medium text-faint">{leader ? `Líder: ${leader.category} · ${formatPercent(leader.sharePct)} de las ventas.` : 'Fuente: metricas_categoria.csv.'}</p>
    </DashboardPanel>
  )
}
