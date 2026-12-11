import { formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { formatAgeRange } from '../lib/age'
import { MARGIN_THRESHOLD } from '../config/dataMapping'
import { InventoryActions } from './Charts'

function Stat({ label, value, color }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/60 px-3 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-0.5 text-lg font-black" style={{ color }}>{value}</p>
    </div>
  )
}

export function PromosTable({ promos, stats, actionGroups, totalStock }) {
  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_-35px_rgba(15,23,42,0.55)] sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-slate-700">Promos bloqueadas</h2>
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-black text-plim-red">{formatNumber(stats.total)}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Falta de costo unitario o margen por debajo del 45%.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Sin costo" value={formatNumber(stats.missingCost)} color="#E61C24" />
          <Stat label="Margen bajo" value={formatNumber(stats.lowMargin)} color="#F59E0B" />
          <Stat label="Promos" value={formatNumber(stats.total)} color="#0072CE" />
          <Stat label="Stock" value={formatNumber(totalStock)} color="#6CB33F" />
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/40 p-3">
        <InventoryActions groups={actionGroups} />
      </div>

      {promos.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center text-xs text-slate-400">
          No hay promos bloqueadas para los filtros seleccionados.
        </div>
      ) : (
        <div className="mt-4 max-h-[430px] overflow-auto rounded-2xl border border-slate-100">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-400">
              <tr>
                <th className="px-3 py-2.5 font-bold">Producto</th>
                <th className="px-3 py-2.5 font-bold">Edad</th>
                <th className="px-3 py-2.5 text-right font-bold">Precio</th>
                <th className="px-3 py-2.5 text-right font-bold">Costo</th>
                <th className="px-3 py-2.5 text-right font-bold">Margen</th>
                <th className="px-3 py-2.5 text-right font-bold">Stock</th>
                <th className="px-3 py-2.5 text-right font-bold">Vendidas</th>
                <th className="px-3 py-2.5 font-bold">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {promos.map((promo) => {
                const missing = promo.cost === null || promo.cost === undefined
                return (
                  <tr key={`${promo.product_id}-${promo.rango_etario_objetivo}`} className="text-xs transition hover:bg-blue-50/30">
                    <td className="max-w-[280px] px-3 py-2.5">
                      <p className="truncate font-bold text-slate-700">{promo.nombre}</p>
                      <p className="truncate text-[10px] text-slate-400">{promo.categoria || 'Sin categoría'}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-plim-blue">{formatAgeRange(promo.rango_etario_objetivo)}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-600">{promo.price ? formatCurrency(promo.price) : '—'}</td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-600">{missing ? '—' : formatCurrency(promo.cost)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <span className={`font-black tabular-nums ${missing ? 'text-slate-300' : promo.margin < MARGIN_THRESHOLD ? 'text-amber-500' : 'text-plim-green'}`}>
                        {missing ? '—' : formatPercent(promo.margin)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-slate-500">{formatNumber(promo.stock)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-slate-500">{formatNumber(promo.soldUnits)}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${missing ? 'bg-red-50 text-plim-red' : 'bg-amber-50 text-amber-600'}`}>
                        {promo.reason}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
