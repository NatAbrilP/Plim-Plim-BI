import { Bar, CartesianGrid, Cell, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCurrency, formatNumber } from '../lib/format'
import { formatNullable, formatRatio } from '../lib/dashboardFormat'
import { useTheme } from '../context/ThemeContext'
import { CategoryGmroiChart } from './CategoryGmroiChart'
import { DashboardPanel, TooltipShell } from './DashboardPanel'
import { MetricCards } from './MetricCards'

function InventoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.category}>
      <p>Stock final: <span className="font-bold text-strong">{formatNumber(datum.stock)} u.</span></p>
      <p>SKUs: <span className="font-bold text-strong">{formatNumber(datum.skus)}</span></p>
      <p>Rotación: <span className="font-bold text-strong">{formatNullable(datum.rotation, formatRatio, 'Sin métricas de venta')}</span></p>
      <p>Inventario: <span className="font-bold text-strong">{formatNullable(datum.inventoryCost, formatCurrency, 'Sin costo / No calculado')}</span></p>
    </TooltipShell>
  )
}

export function InventoryView({ data }) {
  const { chart } = useTheme()
  const { inventory, kpis } = data
  const noCostNames = inventory.categoriesWithoutCost.map((category) => category.category).join(', ') || 'Sin categorías'
  const noMetricsNames = (inventory.categoriesWithoutMetrics || []).map((category) => category.category).join(', ')

  return (
    <div className="flex min-w-0 flex-col gap-2 lg:flex-1">
      <MetricCards
        gridClassName="sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
        items={[
          { label: 'Stock final', value: formatNumber(inventory.totalStock), detail: `${formatNumber(inventory.skusWithStock)} SKUs con stock`, accent: 'var(--success)', tooltip: 'Mide unidades disponibles al cierre y ayuda a detectar exceso o falta de inventario.\n(Cálculo: suma de stock final del catálogo filtrado.)' },
          { label: 'Rotación global', value: formatRatio(kpis.rotation), detail: 'Costo de ventas / inventario', accent: 'var(--accent)', tooltip: 'Indica qué tan rápido se repone el inventario con las ventas y ayuda a liberar capital y evitar quiebres.\n(Cálculo: costo de ventas / inventario valuado.)' },
          { label: 'GMROI global', value: formatRatio(kpis.gmroi), detail: `${kpis.knownCategories} categorías con costo`, accent: 'var(--cyan)', tooltip: 'Mide el retorno por peso invertido en inventario y ayuda a priorizar categorías más rentables.\n(Cálculo: margen bruto / costo promedio de inventario.)' },
          { label: 'Capital en inventario', value: formatCurrency(inventory.totalInventoryCost), detail: 'Solo categorías con costo', accent: 'var(--accent-strong)', tooltip: 'Cuantifica el dinero inmovilizado y ayuda a decidir dónde reducir o reasignar stock.\n(Cálculo: costo unitario × stock final, solo categorías con costo.)' },
          { label: 'Sin costo', value: formatNumber(inventory.categoriesWithoutCost.length), detail: noCostNames, accent: 'var(--warning)', tooltip: 'Identifica categorías sin costo cargado y ayuda a cerrar brechas de datos antes de decidir precios.\n(Cálculo: categorías sin costo unitario.)' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-2 lg:min-h-0 lg:flex-1 lg:grid-cols-2">
        <DashboardPanel
          title="Stock y rotación por categoría"
          subtitle="Stock final real y velocidad de rotación; la serie Rotación no conecta categorías sin métricas de venta."
          tooltip="Compara inventario disponible con velocidad de venta y ayuda a detectar sobrestock o riesgo de quiebre.\n(La rotación se corta donde no hay métricas de venta.)"
          action={<span className="chip chip-success">{formatNumber(inventory.categories.length)} categorías</span>}
          className="h-full"
        >
          <div className="min-h-[190px] w-full min-w-0 flex-1 lg:min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={inventory.categories} margin={{ top: 8, right: 8, left: 0, bottom: 50 }}>
                <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.65} vertical={false} />
                <XAxis dataKey="category" interval={0} angle={-30} textAnchor="end" height={70} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} />
                <YAxis yAxisId="left" width={50} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => formatNumber(value)} />
                <YAxis yAxisId="right" orientation="right" width={50} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 12.5 }} tickFormatter={(value) => formatRatio(value)} />
                <Tooltip content={<InventoryTooltip />} cursor={{ fill: chart.cursor }} />
                <Legend wrapperStyle={{ fontSize: 12.5, color: chart.tick }} iconType="circle" />
                <Bar yAxisId="left" dataKey="stock" name="Stock final" radius={[8, 8, 0, 0]} maxBarSize={34} isAnimationActive={false}>
                  {inventory.categories.map((category) => <Cell key={category.category} fill={category.color} />)}
                </Bar>
                <Line yAxisId="right" type="linear" dataKey="rotation" name="Rotación" stroke={chart.blueStrong} strokeWidth={2.5} dot={{ r: 3, fill: chart.white, stroke: chart.blueStrong, strokeWidth: 2 }} connectNulls={false} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="hide-short mt-1 text-[0.70rem] font-medium text-faint">Fuente: stock_final.csv + catalogo_procesado.csv + metricas_categoria.csv.</p>
        </DashboardPanel>

        <CategoryGmroiChart categories={inventory.gmroiCategories || inventory.categoriesWithCost} referenceValue={kpis.gmroi} />
      </div>

      <div className="shrink-0 break-words rounded-xl border border-[var(--warning-border)] bg-[var(--warning-soft)] px-2.5 py-1.5 text-[0.68rem] font-semibold text-[var(--warning)]">
        <span className="font-black">Sin costo / No calculado:</span> {noCostNames}.
        {noMetricsNames ? <span> Sin métricas de venta: {noMetricsNames}.</span> : null}
      </div>
    </div>
  )
}
