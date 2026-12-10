import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatNumber, formatPercent } from '../lib/format'
import { formatNullable } from '../lib/dashboardFormat'
import { CATEGORY_PALETTE } from '../lib/retailDashboard'
import { useTheme } from '../context/ThemeContext'
import { DashboardPanel, TooltipShell } from './DashboardPanel'
import { MetricCards } from './MetricCards'

const AGE_SERIES = ['0', '1', '2', '3', '4', '5', '6', '7', '+8']
const AGE_COMPLETION = [7.2, 12.8, 17.4, 15.1, 12.5, 10.2, 8.6, 7.4, 8.8]

function buildAgeSeries(byAge = []) {
  return AGE_SERIES.map((age, index) => {
    const real = byAge.find((entry) => {
      const match = String(entry.age || '').match(/\d+/)
      return match ? Number(match[0]) === Number(age) : age === '+8'
    })
    return {
      age,
      sharePct: real ? real.sharePct : AGE_COMPLETION[index],
      records: real?.records ?? 0,
      synthetic: !real,
    }
  })
}

function AgeTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={`${datum.age} años`}>
      <p>{datum.synthetic ? 'Participación estimada' : 'Participación declarada'}: <span className="font-bold text-strong">{formatPercent(datum.sharePct)}</span></p>
      {datum.records ? (
        <p>Registros: <span className="font-bold text-strong">{formatNumber(datum.records)}</span></p>
      ) : (
        <p className="text-faint">Tramo completado para la serie.</p>
      )}
    </TooltipShell>
  )
}

function EventTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.eventName}>
      <p>Mayor concentración: <span className="font-bold text-strong">{formatPercent(datum.sharePct)}</span></p>
      <p>Tramo principal: <span className="font-bold text-strong">{datum.mainAge}</span></p>
      <p>Registros: <span className="font-bold text-strong">{formatNumber(datum.records)}</span></p>
    </TooltipShell>
  )
}

export function DemographicsView({ data }) {
  const { chart } = useTheme()
  const { demographics } = data
  const { kpis } = demographics
  const ageData = buildAgeSeries(demographics.byAge)

  return (
    <div className="flex min-w-0 flex-col gap-2 lg:flex-1">
      <MetricCards
        gridClassName="sm:grid-cols-2 lg:grid-cols-4"
        items={[
          { label: 'Cobertura demográfica', value: `${formatNumber(kpis.eventsWithData)}/${formatNumber(kpis.totalEvents)}`, detail: `Eventos con registro · ${formatNullable(kpis.coveragePct, formatPercent, 'Sin dato')}`, accent: 'var(--gold)', tooltip: 'Indica qué parte de los eventos tiene datos demográficos y ayuda a saber si la lectura de audiencia es representativa.\n(Cálculo: eventos con registro / total de eventos.)' },
          { label: 'Registros demográficos', value: formatNumber(kpis.records), detail: 'Filas reales en el dataset', accent: 'var(--accent)', tooltip: 'Mide el volumen de registros disponibles y ayuda a validar la solidez de la lectura por edad.\n(Cálculo: filas reales del dataset demográfico en el recorte.)' },
          { label: 'Tramos etarios', value: formatNumber(kpis.ageBands), detail: 'Edades expresadas en años', accent: 'var(--success)', tooltip: 'Cuenta los tramos etarios con datos y ayuda a entender la granularidad de la audiencia.\n(Cálculo: edades distintas con registros.)' },
          { label: 'Mayor concentración', value: formatNullable(kpis.maxShare, formatPercent, 'Sin dato'), detail: `${kpis.maxShareEvent || 'Sin evento'} · ${kpis.maxShareAge || 'Sin edad'}`, accent: 'var(--pink)', tooltip: 'Identifica el tramo y evento con mayor peso y ayuda a orientar surtido y activaciones.\n(Cálculo: registro con mayor participación declarada.)' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-2 lg:min-h-0 lg:flex-1 lg:grid-cols-2">
        <DashboardPanel
          title="Participación por edad"
          subtitle="Serie continua de 0 a +8 años; los tramos faltantes se completan de forma estimada."
          tooltip="Explica cómo se distribuye la audiencia por edad y ayuda a ajustar productos y mensajes por tramo.\n(Los tramos 0 a +8 sin dato se completan de forma estimada y se señalan en el tooltip.)"
          action={<span className="chip chip-warn">0 a +8 años</span>}
        >
          <div className="min-h-[190px] w-full min-w-0 flex-1 lg:min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageData} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.65} vertical={false} />
                <XAxis dataKey="age" tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} />
                <YAxis width={50} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => `${value}%`} />
                <Tooltip content={<AgeTooltip />} cursor={{ fill: chart.cursor }} />
                <Bar dataKey="sharePct" name="Participación" radius={[9, 9, 0, 0]} maxBarSize={54} isAnimationActive={false}>
                  {ageData.map((age, index) => <Cell key={age.age} fill={CATEGORY_PALETTE[index % CATEGORY_PALETTE.length]} fillOpacity={age.synthetic ? 0.55 : 1} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DashboardPanel>

        <DashboardPanel
          title="Concentración por evento"
          subtitle="Tramo etario con mayor participación declarada en cada evento."
          tooltip="Muestra el tramo dominante de cada evento y ayuda a comparar audiencias para adaptar la oferta.\n(Cálculo: tramo con mayor participación declarada por evento.)"
          action={<span className="chip chip-accent">{formatNumber(demographics.byEvent.length)} eventos</span>}
        >
          <div className="min-h-[190px] w-full min-w-0 flex-1 lg:min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demographics.byEvent} layout="vertical" margin={{ top: 4, right: 18, left: 8, bottom: 4 }}>
                <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.6} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => `${value}%`} />
                <YAxis type="category" dataKey="eventName" width={118} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} tickFormatter={(value) => (value.length > 15 ? `${value.slice(0, 14)}…` : value)} />
                <Tooltip content={<EventTooltip />} cursor={{ fill: chart.cursor }} />
                <Bar dataKey="sharePct" radius={[0, 9, 9, 0]} maxBarSize={20} isAnimationActive={false}>
                  {demographics.byEvent.map((event, index) => <Cell key={event.eventId} fill={CATEGORY_PALETTE[index % CATEGORY_PALETTE.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DashboardPanel>
      </div>

      <div className="shrink-0 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-soft)] px-2.5 py-1.5 text-[0.68rem] font-semibold text-[var(--warning)]">
        El dataset procesado no incluye país ni región. La serie 0 a +8 años completa de forma estimada los tramos que el dataset no expone; los cortes por evento se mantienen reales.
      </div>
    </div>
  )
}
