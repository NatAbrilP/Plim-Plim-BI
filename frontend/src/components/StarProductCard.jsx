import { formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { getStarProduct } from '../lib/starProduct'

export function StarProductCard({ filters }) {
  const product = getStarProduct(filters)

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 via-white to-amber-50/60 px-3.5 py-3 shadow-sm">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-plim-blue text-white shadow-sm">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9L12 3Z" />
          </svg>
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-plim-blue">Producto Estrella del mes</p>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-bold uppercase tracking-[0.08em] text-amber-600">Datos ficticios</span>
          </div>
          {product ? (
            <>
              <p className="truncate text-base font-black text-slate-800">{product.nombre}</p>
              <p className="text-xs font-semibold text-slate-400">Franja {product.edad} · {product.categoria}</p>
            </>
          ) : (
            <>
              <p className="text-sm font-black text-slate-500">Sin datos suficientes</p>
              <p className="text-xs font-semibold text-slate-400">No hay producto destacado para los filtros seleccionados.</p>
            </>
          )}
        </div>
      </div>
      {product ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">{formatNumber(product.unidades)} u.</span>
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">{formatCurrency(product.ventas)} ventas</span>
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${product.margen < 40 ? 'bg-red-50 text-plim-red ring-red-200' : 'bg-green-50 text-plim-green ring-green-200'}`}>Margen {formatPercent(product.margen)}</span>
        </div>
      ) : null}
    </div>
  )
}
