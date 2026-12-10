import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { useTheme } from '../context/ThemeContext'
import { DashboardPanel, TooltipShell } from './DashboardPanel'

function DonutTooltip({ active, payload, total }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.category}>
      <p>Ventas: <span className="font-bold text-strong">{formatCurrency(datum.revenue)}</span></p>
      <p>Participación: <span className="font-bold text-strong">{formatPercent(total > 0 ? (datum.revenue / total) * 100 : 0)}</span></p>
      <p>Unidades: <span className="font-bold text-strong">{formatNumber(datum.units)}</span></p>
    </TooltipShell>
  )
}

export function RevenueDonutChart({ categories, className = '' }) {
  const { chart } = useTheme()
  const data = [...categories].filter((category) => category.revenue > 0).sort((a, b) => b.revenue - a.revenue)
  const total = data.reduce((sum, category) => sum + category.revenue, 0)
  const leader = data[0]

  return (
    <DashboardPanel
      title="Mix de ventas"
      subtitle="Proporción de facturación por categoría."
      tooltip="La dona reparte la facturación neta real entre categorías. Si una categoría no tiene ventas en el recorte, no se dibuja."
      action={<span className="chip">{data.length} categorías</span>}
      className={`h-full ${className}`}
    >
      {data.length ? (
        <>
          <div className="relative min-h-[210px] w-full flex-1 lg:min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="revenue" nameKey="category" cx="50%" cy="50%" innerRadius="58%" outerRadius="84%" paddingAngle={2} cornerRadius={6} stroke={chart.white} strokeWidth={2} isAnimationActive={false}>
                  {data.map((category) => <Cell key={category.category} fill={category.color || chart.blue} />)}
                </Pie>
                <Tooltip content={<DonutTooltip total={total} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-[0.64rem] font-black uppercase tracking-[0.16em] text-faint">Ventas</p>
              <p className="mt-0.5 text-base font-black tracking-tight text-strong 2xl:text-xl">{formatCompactCurrency(total)}</p>
              <p className="mt-0.5 max-w-[120px] truncate text-[0.70rem] font-semibold text-muted">{leader?.category}</p>
            </div>
          </div>
          <div className="hide-short mt-1 grid max-h-[52px] shrink-0 grid-cols-2 gap-x-2 gap-y-1 overflow-y-auto pr-1">
            {data.map((category) => (
              <div key={category.category} className="flex min-w-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2 py-0.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: category.color || chart.blue }} />
                <span className="truncate text-[0.70rem] font-bold text-muted">{category.category}</span>
                <span className="ml-auto shrink-0 text-[0.66rem] font-black text-faint">{formatPercent(total > 0 ? (category.revenue / total) * 100 : 0)}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state min-h-[210px] flex-1 lg:min-h-0">Sin ventas para los filtros seleccionados.</div>
      )}
    </DashboardPanel>
  )
}
