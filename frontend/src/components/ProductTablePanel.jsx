import { formatCompactCurrency, formatNumber, formatPercent } from '../lib/format'
import { MARGIN_THRESHOLD } from '../config/dataMapping'
import { DashboardPanel } from './DashboardPanel'

export function ProductTablePanel({ products, search = '', className = '' }) {
  const term = search.trim().toLowerCase()
  const allRows = [...products].sort((a, b) => (b.revenue ?? -Infinity) - (a.revenue ?? -Infinity) || (a.label || a.name).localeCompare(b.label || b.name, 'es'))
  const rows = term
    ? allRows.filter((product) => `${product.label || product.name} ${product.category || ''}`.toLowerCase().includes(term))
    : allRows
  const withoutCost = allRows.filter((product) => product.status === 'Sin costo / No calculado' || product.cost == null).length

  return (
    <DashboardPanel
      title="Detalle de productos"
      subtitle="Ventas, margen y stock; los faltantes de costo quedan explícitos."
      tooltip="Lista los productos del catálogo filtrado. Si un producto no tiene costo, el margen queda como “Sin costo / No calculado” en lugar de asumir cero."
      action={<span className="chip">{formatNumber(rows.length)} productos</span>}
      className={`h-full ${className}`}
    >
      {rows.length ? (
        <div className="min-h-[220px] flex-1 overflow-auto rounded-xl border border-[var(--border)] lg:min-h-0">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[var(--surface-soft)] text-[0.64rem] font-black uppercase tracking-[0.12em] text-faint backdrop-blur">
              <tr>
                <th className="px-2.5 py-2">Producto</th>
                <th className="px-2.5 py-2">Categoría</th>
                <th className="px-2.5 py-2 text-right">Ventas</th>
                <th className="px-2.5 py-2 text-right">Margen</th>
                <th className="px-2.5 py-2 text-right">Stock</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((product) => {
                const isAlert = product.marginPct != null && product.marginPct < MARGIN_THRESHOLD
                return (
                  <tr key={product.key || product.id} className="border-t border-[var(--border)] align-top transition hover:bg-[var(--surface-soft)]">
                    <td className="max-w-[170px] px-2.5 py-2 font-bold leading-snug text-strong">{product.label || product.name}</td>
                    <td className="px-2.5 py-2 text-muted">{product.category || null}</td>
                    <td className="px-2.5 py-2 text-right font-semibold tabular-nums text-body">{product.revenue == null ? null : formatCompactCurrency(product.revenue)}</td>
                    <td className="px-2.5 py-2 text-right">
                      {product.marginPct == null ? (
                        <span className="chip chip-warn !px-1.5 !py-0.5 !text-[0.60rem]">Sin costo / No calculado</span>
                      ) : (
                        <span className={`chip !px-1.5 !py-0.5 !text-[0.64rem] ${isAlert ? 'chip-danger' : 'chip-success'}`}>{formatPercent(product.marginPct)}</span>
                      )}
                    </td>
                    <td className="px-2.5 py-2 text-right tabular-nums text-muted">{product.stock == null ? null : formatNumber(product.stock)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state min-h-[220px] flex-1 lg:min-h-0">{term ? `Sin productos que coincidan con “${search}”.` : 'Sin productos para los filtros seleccionados.'}</div>
      )}
      <p className="hide-short mt-1.5 text-[0.70rem] font-medium text-faint">Margen calculado con costo real. Ítems sin costo: {formatNumber(withoutCost)} · sin imputar 0.</p>
    </DashboardPanel>
  )
}
