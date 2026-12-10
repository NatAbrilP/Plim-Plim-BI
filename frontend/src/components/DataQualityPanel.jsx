import { formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { DashboardPanel } from './DashboardPanel'

function statusClass(status) {
  if (status === 'Sin costo / No calculado') return 'chip-warn'
  if (status === 'Margen bajo (<45%)' || status === 'Bloqueado') return 'chip-danger'
  return 'chip-success'
}

export function DataQualityPanel({ quality, noCostProducts, quarantineProducts, recommendations }) {
  const noCostPreview = noCostProducts.slice(0, 4)
  const noCostExtra = noCostProducts.length - noCostPreview.length

  return (
    <DashboardPanel
      title="Calidad de datos y recomendaciones"
      subtitle="Productos sin costo, registros en cuarentena y acciones recomendadas."
      tooltip="Resume la salud del catálogo: productos activos, sin costo y en cuarentena. Las recomendaciones salen del archivo procesado, no se generan valores nuevos."
      action={(
        <span className="chip">
          {formatNumber(recommendations.length)} recomendaciones
        </span>
      )}
      className="h-full overflow-hidden"
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-2">
          <p className="text-[0.64rem] font-black uppercase tracking-[0.12em] text-faint">Activos</p>
          <p className="stat-value mt-0.5 text-lg">{formatNumber(quality.activeProducts)}</p>
        </div>
        <div className="rounded-xl border border-[var(--warning-border)] bg-[var(--warning-soft)] px-2.5 py-2">
          <p className="text-[0.64rem] font-black uppercase tracking-[0.12em] text-[var(--warning)]">Sin costo</p>
          <p className="stat-value mt-0.5 text-lg text-[var(--warning)]">{formatNumber(quality.noCostProducts)}</p>
        </div>
        <div className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] px-2.5 py-2">
          <p className="text-[0.64rem] font-black uppercase tracking-[0.12em] text-[var(--danger)]">Cuarentena</p>
          <p className="stat-value mt-0.5 text-lg text-[var(--danger)]">{formatNumber(quality.quarantineProducts)}</p>
        </div>
      </div>

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--warning-border)] bg-[var(--warning-soft)] px-2.5 py-2">
          <p className="text-[0.64rem] font-black uppercase tracking-[0.12em] text-[var(--warning)]">Sin costo / No calculado</p>
          <div className="mt-1 flex flex-col gap-0.5">
            {noCostPreview.map((product) => {
              const label = `${product.label || product.name}${product.category ? ` · ${product.category}` : ''}`
              return (
                <span key={product.key || product.id} title={label} className="w-full truncate rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[0.70rem] font-bold text-[var(--warning)]">{label}</span>
              )
            })}
            {noCostExtra > 0 ? <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[0.70rem] font-black text-[var(--warning)]">+{formatNumber(noCostExtra)} más</span> : null}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] px-2.5 py-2">
          <p className="text-[0.64rem] font-black uppercase tracking-[0.12em] text-[var(--danger)]">Registro aislado en cuarentena</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {quarantineProducts.length ? quarantineProducts.map((product) => (
              <span key={`${product.name}-${product.category}`} className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[0.70rem] font-bold text-[var(--danger)]">{product.name}</span>
            )) : <span className="text-[0.70rem] font-bold text-[var(--danger)]">Sin registros</span>}
          </div>
        </div>
      </div>

      <details className="group mt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-[0.74rem] font-black uppercase tracking-[0.1em] text-muted transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]">
          Ver recomendaciones y estado por producto
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-xl border border-[var(--border)]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[var(--surface-soft)] text-[0.64rem] font-black uppercase tracking-[0.1em] text-faint">
              <tr>
                <th className="px-2.5 py-2">Producto</th>
                <th className="px-2.5 py-2">Categoría</th>
                <th className="px-2.5 py-2 text-right">Costo</th>
                <th className="px-2.5 py-2 text-right">Margen</th>
                <th className="px-2.5 py-2 text-right">Stock</th>
                <th className="px-2.5 py-2">Acción</th>
              </tr>
            </thead>
            <tbody>
              {recommendations.map((item) => (
                <tr key={item.id} className="border-t border-[var(--border)] align-top">
                  <td className="px-2.5 py-2 font-bold text-strong">{item.name}</td>
                  <td className="px-2.5 py-2 text-muted">{item.category}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums text-body">{item.cost == null ? 'Sin costo / No calculado' : formatCurrency(item.cost)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums">
                    <span className={`chip !px-1.5 !py-0.5 !text-[0.64rem] ${statusClass(item.status)}`}>
                      {item.margin == null ? 'Sin costo / No calculado' : formatPercent(item.margin)}
                    </span>
                  </td>
                  <td className="px-2.5 py-2 text-right tabular-nums text-body">{item.stock == null ? null : formatNumber(item.stock)}</td>
                  <td className="px-2.5 py-2">
                    <p className="font-bold text-body">{item.action}</p>
                    <p className="text-[0.66rem] font-semibold text-faint">{item.status}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </DashboardPanel>
  )
}
