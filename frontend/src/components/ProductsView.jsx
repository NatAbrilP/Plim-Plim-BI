import { formatNumber, formatPercent } from '../lib/format'
import { formatNullable } from '../lib/dashboardFormat'
import { MarginAlertsPanel } from './MarginAlertsPanel'
import { MetricCards } from './MetricCards'
import { MetricTooltip } from './MetricTooltip'

function RankedProductsCard({ title, rows, accent, tooltip, emptyLabel }) {
  return (
    <article className="surface-card relative flex min-h-[104px] min-w-0 flex-col rounded-2xl px-3 py-2.5 transition duration-300 hover:border-[var(--border-strong)]">
      <span className="absolute left-3 right-3 top-0 h-0.5 rounded-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent 78%)` }} />
      <div className="flex items-start justify-between gap-2">
        <p className="text-[0.64rem] font-black uppercase leading-tight tracking-[0.12em] text-muted">
          <MetricTooltip label={title} text={tooltip}>{title}</MetricTooltip>
        </p>
        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
      </div>
      {rows.length ? (
        <ol className="mt-1.5 space-y-0.5">
          {rows.map((product, index) => (
            <li key={product.key || product.id || product.label} className="flex items-center gap-1.5 text-[0.72rem]">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[0.63rem] font-black" style={{ backgroundColor: `${accent}1f`, color: accent }}>{index + 1}</span>
              <span className="min-w-0 flex-1 truncate font-semibold leading-snug text-body" title={product.label}>{product.label}</span>
              <span className="shrink-0 font-black text-strong">{formatNumber(product.units ?? 0)} u.</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-auto pt-1 text-[0.70rem] font-semibold leading-snug text-faint">{emptyLabel}</p>
      )}
    </article>
  )
}

export function ProductsView({ data }) {
  const { kpis, categoriesWithoutCost, alertCategories, products } = data
  const withSales = products.rows.filter((product) => (product.units ?? 0) > 0)
  const byLabel = (a, b) => String(a.label || '').localeCompare(String(b.label || ''), 'es')
  const topSellers = [...withSales]
    .sort((a, b) => (b.units - a.units) || ((b.revenue ?? -Infinity) - (a.revenue ?? -Infinity)) || byLabel(a, b))
    .slice(0, 3)
  const bottomSellers = [...withSales]
    .sort((a, b) => (a.units - b.units) || ((a.revenue ?? Infinity) - (b.revenue ?? Infinity)) || byLabel(a, b))
    .slice(0, 3)

  return (
    <div className="flex min-w-0 flex-col gap-2 lg:flex-1">
      <MetricCards
        gridClassName="sm:grid-cols-2 lg:grid-cols-4"
        items={[
          { label: 'Margen bruto promedio', value: formatNullable(kpis.marginPct, formatPercent, 'Sin dato'), detail: 'Sobre categorías con costo', accent: 'var(--accent-strong)', tooltip: 'Resume la rentabilidad del negocio y ayuda a evaluar si el mix y los precios sostienen el objetivo.\n(Cálculo: margen ponderado de categorías con costo.)' },
          { label: 'Productos sobre 45%', value: formatNumber(products.healthy.length), detail: 'Margen saludable', accent: 'var(--success)', tooltip: 'Cuenta los productos con margen saludable y ayuda a identificar la base rentable del catálogo.\n(Cálculo: margen mayor o igual a 45%.)' },
          { label: 'Productos bajo 45%', value: formatNumber(products.underThreshold.length), detail: 'Revisar precio o costo', accent: 'var(--danger)', tooltip: 'Cuenta los productos en riesgo y ayuda a priorizar la revisión de precio o costo.\n(Cálculo: margen menor a 45%.)' },
          { label: 'Productos sin costo', value: formatNumber(products.withoutCost.length), detail: 'Sin costo / No calculado', accent: 'var(--warning)', tooltip: 'Señala productos sin costo cargado y ayuda a evitar decisiones de margen con datos incompletos.\n(Cálculo: productos sin costo unitario.)' },
        ]}
      />

      <div className="grid min-w-0 shrink-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        <article className="surface-card relative flex min-h-[104px] min-w-0 flex-col rounded-2xl px-3 py-2.5 transition duration-300 hover:border-[var(--border-strong)]">
          <span className="absolute left-3 right-3 top-0 h-0.5 rounded-full" style={{ background: 'linear-gradient(90deg, var(--accent), transparent 78%)' }} />
          <div className="flex items-start justify-between gap-2">
            <p className="text-[0.64rem] font-black uppercase leading-tight tracking-[0.12em] text-muted">
              <MetricTooltip label="Productos diferentes" text="Cantidad de productos distintos del catálogo filtrado y cuántos registran ventas.">Productos diferentes</MetricTooltip>
            </p>
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
          </div>
          <p className="stat-value mt-1.5 break-words text-xl">{formatNumber(products.totalDistinct ?? products.rows.length)}</p>
          <p className="mt-auto pt-1 text-[0.70rem] font-semibold leading-snug text-faint">{formatNumber(products.withSales ?? 0)} con ventas en el recorte</p>
        </article>
        <RankedProductsCard
          title="Top 3 más vendidos"
          rows={topSellers}
          accent="var(--success)"
          tooltip="Destaca los productos con más tracción y ayuda a asegurar stock y replicar su éxito.\n(Cálculo: ranking por unidades vendidas.)"
          emptyLabel="Sin ventas para los filtros activos."
        />
        <RankedProductsCard
          title="Top 3 menos vendidos"
          rows={bottomSellers}
          accent="var(--gold)"
          tooltip="Señala los productos de menor salida y ayuda a decidir promociones, reasignación o salida.\n(Cálculo: ranking por unidades entre productos con ventas.)"
          emptyLabel="Sin ventas para los filtros activos."
        />
      </div>

      <div className="flex min-w-0 flex-col gap-2 lg:min-h-0 lg:flex-1">
        <MarginAlertsPanel
          categories={data.categoriesWithCost}
          categoriesWithoutCost={categoriesWithoutCost}
          alerts={alertCategories}
          title="Margen por categoría (umbral 45%)"
          subtitle="Cada categoría se compara contra el margen mínimo; no se imputan valores a las que no tienen costo."
        />
      </div>
    </div>
  )
}
