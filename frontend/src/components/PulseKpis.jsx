import { formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { formatNullable } from '../lib/dashboardFormat'
import { buildKpiMetrics } from '../lib/kpiMetrics'
import { useTheme } from '../context/ThemeContext'
import { MetricTooltip } from './MetricTooltip'
import { Sparkline } from './Sparkline'

const KPI_META = [
  {
    key: 'revenue',
    label: 'Ventas totales',
    accent: 'var(--accent)',
    format: formatCurrency,
    detail: 'Facturación neta procesada',
    tooltip: 'Mide la facturación real del recorte y ayuda a dimensionar el negocio y comparar períodos.\n(Cálculo: suma de ingresos netos.)',
  },
  {
    key: 'ticket',
    label: 'Ticket promedio',
    accent: 'var(--cyan)',
    format: formatCurrency,
    detail: 'Ventas / tickets únicos',
    tooltip: 'Indica el gasto medio por compra y ayuda a evaluar el poder de compra y el mix.\n(Cálculo: facturación / tickets únicos.)',
  },
  {
    key: 'units',
    label: 'Productos vendidos',
    accent: 'var(--gold)',
    format: formatNumber,
    detail: 'Unidades reales del detalle',
    tooltip: 'Muestra la tracción real del catálogo y ayuda a detectar productos con salida.\n(Cálculo: suma de unidades del detalle de ventas.)',
  },
  {
    key: 'stock',
    label: 'Quiebre de stock',
    accent: 'var(--danger)',
    detail: 'SKUs con stock final en cero',
    tooltip: 'Señala SKUs sin stock y ayuda a priorizar reposición para evitar ventas perdidas.\n(Cálculo: SKUs del catálogo filtrado con stock final en cero.)',
  },
]

function VariationBadge({ value }) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return <span className="chip !px-1.5 !py-0.5 !text-[0.66rem]">s/d</span>
  }
  const positive = value >= 0
  return (
    <span className={`chip !px-1.5 !py-0.5 !text-[0.66rem] ${positive ? 'chip-success' : 'chip-danger'}`} title="Variación contra la primera mitad del período filtrado">
      {positive ? '+' : ''}{formatPercent(value)}
    </span>
  )
}

export function PulseKpis({ data }) {
  const { chart } = useTheme()
  const metrics = buildKpiMetrics(data)
  const sparkColors = {
    revenue: chart.blue,
    ticket: chart.teal,
    units: chart.yellow,
  }

  return (
    <section className="shrink-0">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_META.map((item) => {
          const metric = metrics[item.key]
          const isStock = item.key === 'stock'
          const accent = isStock && metric.value === 0 ? 'var(--success)' : item.accent
          const share = metric.share
          const stockChip = isStock
            ? (
              <span className={`chip !px-1.5 !py-0.5 !text-[0.66rem] ${metric.value > 0 ? 'chip-danger' : 'chip-success'}`}>
                {formatNullable(share, formatPercent, 's/d')} del catálogo
              </span>
            )
            : <VariationBadge value={metric.variation} />

          return (
            <article key={item.key} className="surface-card relative flex min-h-[86px] min-w-0 flex-col rounded-2xl px-3 py-2.5 transition duration-300 hover:border-[var(--border-strong)]">
              <span className="absolute left-3 right-3 top-0 h-0.5 rounded-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent 80%)` }} />
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 break-words text-[0.68rem] font-black uppercase leading-tight tracking-[0.13em] text-muted">
                  <MetricTooltip label={item.label} text={item.tooltip}>{item.label}</MetricTooltip>
                </p>
                {stockChip}
              </div>
              <p className="stat-value mt-1.5 break-words text-lg sm:text-[1.48rem]">
                {isStock ? formatNumber(metric.value) : item.format(metric.value)}
              </p>
              <div className="mt-auto flex items-end justify-between gap-2 pt-1">
                <p className="min-w-0 text-[0.68rem] font-semibold leading-snug text-faint">
                  {isStock
                    ? `${formatNumber(metric.totalSkus)} SKUs en el catálogo filtrado`
                    : item.detail}
                </p>
                {isStock ? (
                  <div className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-[var(--surface-soft)]" title="Cobertura de stock del catálogo">
                    <div className="h-full rounded-full bg-[var(--success)]" style={{ width: `${share === null ? 0 : Math.max(0, 100 - share)}%` }} />
                  </div>
                ) : (
                  <div className="w-16 shrink-0 sm:w-20">
                    <Sparkline data={metric.series} color={sparkColors[item.key]} />
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
