import { useId } from 'react'
import { Area, AreaChart, CartesianGrid, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompactCurrency, formatNumber } from '../lib/format'
import { useTheme } from '../context/ThemeContext'
import { DashboardPanel, TooltipShell } from './DashboardPanel'

function TrendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.label}>
      <p>Ventas: <span className="font-bold text-strong">{formatCompactCurrency(datum.revenue)}</span></p>
      <p>Unidades: <span className="font-bold text-strong">{formatNumber(datum.units)}</span></p>
      <p>Tickets: <span className="font-bold text-strong">{formatNumber(datum.tickets)}</span></p>
    </TooltipShell>
  )
}

export function SalesTrendChart({ trend, bestDay, className = '' }) {
  const { chart } = useTheme()
  const rawId = useId()
  const gradientId = `sales-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const average = trend.length ? trend.reduce((total, day) => total + day.revenue, 0) / trend.length : 0
  const peakIndex = bestDay ? trend.findIndex((day) => day.date === bestDay.date) : -1
  const peakLabelPosition = peakIndex >= trend.length * 0.72 ? 'left' : peakIndex >= 0 && peakIndex <= trend.length * 0.28 ? 'right' : 'top'

  return (
    <DashboardPanel
      title="Evolución y estacionalidad de ventas"
      subtitle="Facturación diaria del período procesado, con media de referencia y lectura interactiva."
      tooltip="Mide la evolución diaria de ventas y ayuda a detectar tendencia, estacionalidad y días atípicos.\n(Cálculo: facturación neta por día; línea punteada = media.)"
      action={bestDay ? (
        <span className="chip chip-accent">
          Mejor día: {bestDay.label} · {formatCompactCurrency(bestDay.revenue)}
        </span>
      ) : null}
      className={className}
    >
      {trend.length ? (
        <div className="min-h-[190px] w-full min-w-0 flex-1 lg:min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 22, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chart.blue} stopOpacity={0.34} />
                  <stop offset="100%" stopColor={chart.blue} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.7} vertical={false} />
              <XAxis dataKey="label" minTickGap={24} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} dy={6} />
              <YAxis tickLine={false} axisLine={false} width={66} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => formatCompactCurrency(value)} />
              <Tooltip content={<TrendTooltip />} cursor={{ stroke: chart.blue, strokeDasharray: '4 4', strokeOpacity: 0.5 }} />
              <ReferenceLine
                y={average}
                stroke={chart.axis}
                strokeDasharray="5 5"
                strokeWidth={1.5}
                label={{ value: `Media ${formatCompactCurrency(average)}`, position: 'insideTopLeft', fill: chart.tick, fontSize: 11.5, fontWeight: 700 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke={chart.blue}
                strokeWidth={3}
                fill={`url(#${gradientId})`}
                isAnimationActive={false}
                activeDot={{ r: 5, fill: chart.white, stroke: chart.blueStrong, strokeWidth: 2.5 }}
                dot={{ r: 2.2, fill: chart.white, stroke: chart.blue, strokeWidth: 1.8 }}
              />
              {bestDay ? (
                <ReferenceDot
                  x={bestDay.label}
                  y={bestDay.revenue}
                  r={5}
                  fill={chart.white}
                  stroke={chart.blueStrong}
                  strokeWidth={2.5}
                  label={{ value: 'Pico', position: peakLabelPosition, fill: chart.blueStrong, fontSize: 11.5, fontWeight: 800 }}
                />
              ) : null}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="empty-state min-h-[190px] flex-1 lg:min-h-0">Sin ventas para los filtros seleccionados.</div>
      )}
      <p className="hide-short mt-1 text-[0.70rem] font-medium text-faint">Fuente: ventas.csv + detalle_ventas.csv · línea punteada = media diaria.</p>
    </DashboardPanel>
  )
}
