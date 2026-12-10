import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCurrency } from '../lib/format'
import { useTheme } from '../context/ThemeContext'
import { DashboardPanel, TooltipShell } from './DashboardPanel'
import { formatNullable, formatRatio } from '../lib/dashboardFormat'
import { MARGIN_THRESHOLD } from '../lib/retailDashboard'

function GmroiTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload
  return (
    <TooltipShell title={datum.category}>
      <p>GMROI: <span className="font-bold text-strong">{formatNullable(datum.gmroi, formatRatio, 'Sin costo / No calculado')}</span></p>
      <p>Rotación: <span className="font-bold text-strong">{formatNullable(datum.rotation, formatRatio, 'Sin costo / No calculado')}</span></p>
      <p>Margen: <span className="font-bold text-strong">{formatNullable(datum.marginPct, (value) => `${value.toFixed(1)}%`, 'Sin costo / No calculado')}</span></p>
      <p>Inventario: <span className="font-bold text-strong">{formatNullable(datum.inventoryCost, formatCurrency, 'Sin calcular')}</span></p>
    </TooltipShell>
  )
}

export function CategoryGmroiChart({ categories, referenceValue }) {
  const { chart, isDark } = useTheme()
  const blue = isDark ? '#38bdf8' : '#0284c7'
  const pink = isDark ? '#f472b6' : '#db2777'
  const alertColor = isDark ? '#f87171' : '#dc2626'
  const palette = [blue, pink]
  const data = [...categories].sort((a, b) => (b.gmroi ?? 0) - (a.gmroi ?? 0))
  const alerts = data.filter((category) => category.marginPct !== null && category.marginPct !== undefined && category.marginPct < MARGIN_THRESHOLD).length
  const reference = Number(referenceValue)
  const hasReference = Number.isFinite(reference) && reference > 0

  return (
    <DashboardPanel
      title="GMROI por categoría con costo"
      subtitle="Retorno sobre capital inmovilizado; solo categorías con costo real y métricas de venta."
      tooltip="Mide la rentabilidad por inventario invertido y ayuda a decidir en qué categorías conviene poner capital.\n(Cálculo: margen bruto / costo promedio de inventario; rojo = margen bajo 45%.)"
      action={<span className={`chip ${alerts > 0 ? 'chip-danger' : 'chip-success'}`}>{alerts > 0 ? `${alerts} en alerta` : 'Sin alertas'}</span>}
      className="h-full"
    >
      <div className="min-h-[200px] w-full min-w-0 flex-1 lg:min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 10, left: 0, bottom: 46 }} barCategoryGap="22%">
            <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" opacity={0.65} vertical={false} />
            <XAxis dataKey="category" interval={0} angle={-26} textAnchor="end" height={62} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} tickFormatter={(value) => (value.length > 14 ? `${value.slice(0, 13)}…` : value)} />
            <YAxis width={46} tickLine={false} axisLine={false} tick={{ fill: chart.tick, fontSize: 11.5 }} tickFormatter={(value) => formatRatio(value)} />
            <Tooltip content={<GmroiTooltip />} cursor={{ fill: chart.cursor }} />
            {hasReference ? <ReferenceLine y={reference} stroke={chart.axis} strokeDasharray="5 4" strokeWidth={1.5} label={{ value: `Ref. ${formatRatio(reference)}`, position: 'insideTopRight', fill: chart.tick, fontSize: 10.5, fontWeight: 700 }} /> : null}
            <Bar dataKey="gmroi" name="GMROI" radius={[7, 7, 0, 0]} maxBarSize={30} isAnimationActive={false}>
              {data.map((category, index) => {
                const isAlert = category.marginPct !== null && category.marginPct !== undefined && category.marginPct < MARGIN_THRESHOLD
                return <Cell key={category.category} fill={isAlert ? alertColor : palette[index % palette.length]} />
              })}
              <LabelList dataKey="gmroi" position="top" offset={5} fill={chart.tick} fontSize={10.5} fontWeight={800} formatter={(value) => (value === null || value === undefined ? '' : formatRatio(value))} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="hide-short mt-1 text-[0.70rem] font-medium text-faint">Fuente: metricas_categoria.csv · GMROI = margen bruto / costo promedio de inventario.</p>
    </DashboardPanel>
  )
}
