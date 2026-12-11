import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompactCurrency, formatCurrency, formatNumber } from '../lib/format'
import { useTheme } from '../context/ThemeContext'
import { DashboardPanel, TooltipShell } from './DashboardPanel'
import { MetricCards } from './MetricCards'

function ChannelTrendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.label || datum.date}>
      <p>Total del día: <span className="font-bold text-strong">{formatCurrency(datum.total)}</span></p>
      {payload.map((item) => (
        <p key={item.dataKey}>{item.name}: <span className="font-bold text-strong">{formatCurrency(item.value)}</span></p>
      ))}
    </TooltipShell>
  )
}

function EventTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.name}>
      <p>Ventas: <span className="font-bold text-strong">{formatCurrency(datum.revenue)}</span></p>
      <p>Tickets: <span className="font-bold text-strong">{formatNumber(datum.tickets)}</span></p>
      <p>Unidades: <span className="font-bold text-strong">{formatNumber(datum.units)}</span></p>
      <p>Canal: <span className="font-bold text-strong">{datum.channelName}</span></p>
    </TooltipShell>
  )
}

function ConfirmedEventsCard({ events }) {
  const { chart } = useTheme()
  const catalog = events.all || events.chartRows || []
  const activeIds = new Set(events.rows.map((event) => event.id))
  const rows = catalog
    .map((event) => {
      const sales = events.rows.find((row) => row.id === event.id)
      return { ...event, active: activeIds.has(event.id), revenue: sales?.revenue ?? 0 }
    })
    .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, 'es'))
  const activeCount = rows.filter((event) => event.active).length
  const colors = [chart.blue, chart.yellow, chart.pink, chart.red]

  return (
    <DashboardPanel
      title="Eventos confirmados y activos"
      subtitle="Confirmados en catálogo y actividad real dentro del recorte."
      tooltip="Distingue eventos confirmados de los que ya generan ventas y ayuda a priorizar activaciones y seguimiento.\n(Cálculo: evento activo = al menos una venta en el recorte.)"
      action={<span className="chip chip-success">{formatNumber(activeCount)}/{formatNumber(rows.length)} activos</span>}
      className="h-full"
    >
      {rows.length ? (
        <div className="min-h-0 flex-1 space-y-1 overflow-auto pr-1">
          {rows.map((event, index) => (
            <div key={event.id} className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-2 py-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.74rem] font-bold leading-tight text-strong">{event.name}</p>
                <p className="truncate text-[0.62rem] font-semibold text-faint">{event.channelName}</p>
              </div>
              <div className="shrink-0 text-right">
                {event.active ? (
                  <p className="text-[0.66rem] font-black tabular-nums text-strong">{formatCompactCurrency(event.revenue)}</p>
                ) : null}
                <span className={`chip !px-1.5 !py-0.5 !text-[0.58rem] ${event.active ? 'chip-success' : 'chip-accent'}`}>{event.active ? 'Activo' : 'Confirmado'}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state min-h-[180px] flex-1 lg:min-h-0">Sin eventos confirmados en el catálogo.</div>
      )}
    </DashboardPanel>
  )
}

export function EventsView({ data }) {
  const { chart } = useTheme()
  const { events, kpis } = data
  const lineData = events.channelTrend.map((point) => {
    const row = { ...point }
    events.channelSeries.forEach((channel) => {
      row[channel.id] = point[channel.id] ?? 0
    })
    return row
  })
  const lineColors = [chart.blueStrong, chart.green, chart.pink, chart.teal, chart.yellow, chart.blue]
  const eventChartData = events.chartRows?.length ? events.chartRows : events.rows
  const eventColors = [chart.blue, chart.yellow, chart.pink, chart.red, chart.teal, chart.green, chart.blueStrong, chart.slate]

  return (
    <div className="flex min-w-0 flex-col gap-2.5 lg:flex-1">
      <MetricCards
        gridClassName="sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
        items={[
          { label: 'Ventas totales', value: formatCurrency(kpis.totalRevenue), detail: `${formatNumber(events.totalUnits)} unidades`, accent: 'var(--accent-strong)', tooltip: 'Mide la facturación del recorte de eventos y ayuda a comparar el peso comercial de cada escenario.\n(Cálculo: suma de ventas netas del detalle.)' },
          { label: 'Eventos con ventas', value: formatNumber(events.count), detail: `${formatNumber(events.totalEvents || events.count)} eventos en catálogo`, accent: 'var(--success)', tooltip: 'Indica cuántos eventos generaron ingresos y ayuda a evaluar efectividad y cobertura de la agenda.\n(Cálculo: eventos con al menos una venta.)' },
          { label: 'Tickets emitidos', value: formatNumber(events.totalTickets), detail: 'Ventas únicas', accent: 'var(--cyan)', tooltip: 'Mide el tráfico de compra y ayuda a leer la capacidad de captación de los eventos.\n(Cálculo: tickets únicos detectados.)' },
          { label: 'Ticket promedio', value: formatCurrency(events.averageTicket), detail: 'Ventas / tickets', accent: 'var(--pink)', tooltip: 'Muestra el gasto medio por ticket y ayuda a evaluar el valor de cada visita.\n(Cálculo: ventas / tickets únicos.)' },
          { label: 'Pico diario', value: events.peak ? formatCurrency(events.peak.revenue) : 'Sin dato', detail: events.peak ? events.peak.label : 'Sin pico registrado', accent: 'var(--gold)', tooltip: 'Señala el día de mayor facturación y ayuda a identificar picos de demanda para planificar recursos.\n(Cálculo: día con mayor venta real del período.)' },
        ]}
      />

      <div className="flex min-w-0 flex-col gap-2.5 lg:min-h-0 lg:flex-1">
        <div className="grid min-w-0 grid-cols-1 gap-2.5 lg:min-h-0 lg:flex-[1.05] lg:grid-cols-3">
          <DashboardPanel
            title="Evolución temporal por canal"
            subtitle="Serie diaria real por canal, con el total de ventas de cada jornada."
            tooltip="Permite comparar el ritmo diario de cada canal y ayuda a detectar caídas o picos para ajustar operación y promoción.\n(Cálculo: facturación diaria real por canal.)"
            action={<span className="chip chip-accent">{formatNumber(lineData.length)} días</span>}
            className="h-full lg:col-span-2"
          >
        <div className="min-h-[190px] w-full min-w-0 flex-1 lg:min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 8, right: 14, left: 0, bottom: 4 }}>
              <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.65} vertical={false} />
              <XAxis dataKey="label" minTickGap={22} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} />
              <YAxis width={62} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => formatCompactCurrency(value)} />
              <Tooltip content={<ChannelTrendTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11.5, color: chart.tick }} iconType="circle" />
              {events.channelSeries.map((channel, index) => (
                <Line
                  key={channel.id}
                  type="monotone"
                  dataKey={channel.id}
                  name={channel.name}
                  stroke={lineColors[index % lineColors.length]}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="hide-short mt-1 text-[0.70rem] font-medium text-faint">Fuente: ventas.csv + detalle_ventas.csv + eventos.csv + canales.csv.</p>
      </DashboardPanel>

      <ConfirmedEventsCard events={events} />
        </div>

        <div className="min-w-0 shrink-0">
          <DashboardPanel
            title="Ventas por evento"
            subtitle="Ranking real; los eventos sin ventas se muestran en 0."
            tooltip="Ordena los eventos por facturación y ayuda a decidir dónde concentrar el esfuerzo comercial.\n(Cálculo: ranking de ventas reales; eventos sin ventas quedan en cero.)"
            action={<span className="chip chip-accent">Top: {eventChartData[0]?.name || 'Sin dato'}</span>}
            className="min-w-0"
          >
            {eventChartData.length ? (
              <div className="h-64 min-h-[260px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={eventChartData} margin={{ top: 8, right: 8, left: 0, bottom: 48 }}>
                    <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.65} vertical={false} />
                    <XAxis dataKey="name" interval={0} angle={-22} textAnchor="end" height={72} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} tickFormatter={(value) => (value.length > 20 ? `${value.slice(0, 19)}…` : value)} />
                    <YAxis width={62} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => formatCompactCurrency(value)} />
                    <Tooltip content={<EventTooltip />} cursor={{ fill: chart.cursor }} />
                    <Bar dataKey="revenue" name="Ventas" radius={[8, 8, 0, 0]} maxBarSize={54} isAnimationActive={false}>
                      {eventChartData.map((event, index) => <Cell key={event.id} fill={eventColors[index % eventColors.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state h-64 min-h-[260px] w-full min-w-0">Sin eventos para los filtros activos.</div>
            )}
          </DashboardPanel>
        </div>
      </div>
    </div>
  )
}
