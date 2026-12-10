import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { useTheme } from '../context/ThemeContext'
import { DashboardPanel, TooltipShell } from './DashboardPanel'

function ChannelTooltip({ active, payload, total }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.name}>
      <p>Ventas: <span className="font-bold text-strong">{formatCurrency(datum.revenue)}</span></p>
      <p>Participación: <span className="font-bold text-strong">{formatPercent(total > 0 ? (datum.revenue / total) * 100 : 0)}</span></p>
      <p>Tickets: <span className="font-bold text-strong">{formatNumber(datum.tickets)}</span></p>
      <p>Unidades: <span className="font-bold text-strong">{formatNumber(datum.units)}</span></p>
    </TooltipShell>
  )
}

export function TopArticlesCard({ products, search = '' }) {
  const term = search.trim().toLowerCase()
  const rows = [...products]
    .filter((product) => (product.revenue ?? 0) > 0)
    .filter((product) => !term || `${product.label || product.name} ${product.category || ''}`.toLowerCase().includes(term))
    .sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0))
    .slice(0, 4)
  const max = rows.reduce((top, product) => Math.max(top, product.revenue ?? 0), 0)

  return (
    <DashboardPanel
      title="Top artículos"
      subtitle="Productos que más facturan en el recorte."
      tooltip="Identifica los artículos más relevantes por facturación y ayuda a proteger stock y replicar su desempeño.\n(Cálculo: ranking de ventas netas; solo productos con ventas mayores a cero.)"
      action={<span className="chip chip-accent">Top</span>}
      className="h-full"
    >
      {rows.length ? (
        <div className="space-y-0.5">
          {rows.map((product, index) => (
            <div key={product.key || product.id} className={`grid min-w-0 grid-cols-[18px_minmax(0,1fr)_64px] items-center gap-1.5 ${index >= 3 ? 'hide-short' : ''}`}>
              <span className="flex h-4 w-4 items-center justify-center rounded bg-[var(--surface-soft)] text-[0.62rem] font-black text-muted">{index + 1}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-[0.76rem] font-bold leading-tight text-strong">{product.label || product.name}</p>
                  {product.category ? <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[0.58rem] font-bold text-[var(--accent)]">{product.category}</span> : null}
                </div>
                <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-[var(--surface-soft)]">
                  <div className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--pink)]" style={{ width: `${Math.max(((product.revenue ?? 0) / max) * 100, 2)}%` }} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-[0.68rem] font-black tabular-nums text-strong">{formatCompactCurrency(product.revenue)}</p>
                <p className="text-[0.60rem] text-faint">{formatNumber(product.units)} u.</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state min-h-[180px] flex-1 lg:min-h-0">{term ? `Sin artículos para “${search}”.` : 'Sin artículos con ventas en este recorte.'}</div>
      )}
    </DashboardPanel>
  )
}

export function ChannelPerformanceCard({ channels }) {
  const { isDark } = useTheme()
  const palette = ['#0284c7', '#db2777']
  const rows = [...channels].filter((channel) => (channel.revenue ?? 0) > 0).sort((a, b) => b.revenue - a.revenue)
  const total = rows.reduce((sum, channel) => sum + channel.revenue, 0)
  const leader = rows[0]

  return (
    <DashboardPanel
      title="Rendimiento por punto de venta"
      subtitle="Mix de facturación real por canal del recorte."
      tooltip="Muestra el mix de facturación por canal y ayuda a decidir dónde invertir esfuerzo comercial y promociones.\n(Cálculo: participación de ventas netas por canal.)"
      action={leader ? <span className="chip chip-success">{leader.name}</span> : null}
      className="h-full"
    >
      {rows.length ? (
        <div className="flex min-h-[210px] w-full min-w-0 flex-1 flex-col items-center gap-2 lg:min-h-0 lg:flex-row lg:gap-1.5">
          <div className="relative h-[200px] w-full min-w-0 lg:h-full lg:min-h-[190px] lg:flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={rows}
                  dataKey="revenue"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={3}
                  cornerRadius={6}
                  stroke={isDark ? '#0f1a2b' : '#ffffff'}
                  strokeWidth={2}
                  isAnimationActive={false}
                  labelLine={false}
                  label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                    if (percent < 0.06) return null
                    const RAD = Math.PI / 180
                    const radius = innerRadius + (outerRadius - innerRadius) / 2
                    const x = cx + radius * Math.cos(-midAngle * RAD)
                    const y = cy + radius * Math.sin(-midAngle * RAD)
                    return (
                      <text x={x} y={y} fill={isDark ? '#0f1a2b' : '#ffffff'} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={800}>
                        {`${Math.round(percent * 100)}%`}
                      </text>
                    )
                  }}
                >
                  {rows.map((channel, index) => (
                    <Cell key={channel.id} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChannelTooltip total={total} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-[0.62rem] font-black uppercase tracking-[0.16em] text-faint">Ventas</p>
              <p className="mt-0.5 text-base font-black tracking-tight text-strong">{formatCompactCurrency(total)}</p>
              <p className="mt-0.5 max-w-[110px] truncate text-[0.68rem] font-semibold text-muted">{leader?.name}</p>
            </div>
          </div>
          <div className="flex w-full min-w-0 shrink-0 flex-col gap-1 lg:w-[40%]">
            {rows.map((channel, index) => (
              <div key={channel.id} className="flex min-w-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2 py-0.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: palette[index % palette.length] }} />
                <span className="truncate text-[0.68rem] font-bold text-muted">{channel.name}</span>
                <span className="ml-auto shrink-0 text-[0.66rem] font-black text-faint">{formatPercent(total > 0 ? (channel.revenue / total) * 100 : 0)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state min-h-[180px] flex-1 lg:min-h-0">Sin ventas por canal en este recorte.</div>
      )}
    </DashboardPanel>
  )
}
