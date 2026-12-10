import { CategoryPerformanceChart } from './CategoryPerformanceChart'
import { ChannelPerformanceCard, TopArticlesCard } from './CompactInsights'
import { PulseKpis } from './PulseKpis'
import { SalesTrendChart } from './SalesTrendChart'

function DashboardLoading() {
  return (
    <div className="flex min-h-0 flex-col gap-2 lg:flex-1 lg:overflow-hidden">
      <div className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div key={item} className="surface-card h-[86px] animate-pulse rounded-2xl" />)}
      </div>
      <div className="grid gap-2 lg:min-h-0 lg:flex-[1.5] lg:grid-cols-3">
        <div className="surface-card animate-pulse rounded-2xl lg:col-span-2" />
        <div className="surface-card animate-pulse rounded-2xl" />
      </div>
      <div className="grid gap-2 lg:min-h-0 lg:flex-[1.05] lg:grid-cols-3">
        {[0, 1, 2].map((item) => <div key={item} className="surface-card animate-pulse rounded-2xl" />)}
      </div>
      <div className="grid gap-2 lg:min-h-0 lg:flex-[1.2] lg:grid-cols-2">
        {[0, 1].map((item) => <div key={item} className="surface-card animate-pulse rounded-2xl" />)}
      </div>
    </div>
  )
}

export function ExecutiveDashboard({ data, loading, error, search = '' }) {
  if (loading) return <DashboardLoading />

  if (error) {
    return (
      <div className="surface-card flex min-h-0 flex-1 items-center justify-center rounded-2xl border-[var(--danger-border)] p-6 text-center">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--danger)]">No se pudieron cargar los datos procesados</p>
          <p className="mt-1 text-xs font-semibold text-muted">{error.message}</p>
          <p className="mt-2 text-xs text-muted">Ejecutá <code className="rounded bg-[var(--surface-soft)] px-1.5 py-0.5 font-mono text-strong">npm run sync:data</code> dentro de <code className="rounded bg-[var(--surface-soft)] px-1.5 py-0.5 font-mono text-strong">frontend/</code>.</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return <div className="surface-card flex min-h-0 flex-1 items-center justify-center rounded-2xl p-6 text-center text-sm font-semibold text-muted">Sin datos procesados disponibles.</div>
  }

  const noSales = !data.salesLines?.length

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2.5" style={{ '--panel-accent': 'var(--accent)' }}>
      {noSales ? (
        <div className="shrink-0 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-soft)] px-3 py-1.5 text-[0.74rem] font-semibold text-[var(--warning)]">
          Sin ventas para los filtros seleccionados. Se mantiene visible el catálogo que coincide con los filtros de producto.
        </div>
      ) : null}

      <PulseKpis data={data} />

      <div className="grid min-w-0 gap-2.5 lg:min-h-0 lg:flex-[1.5] lg:grid-cols-3">
        <SalesTrendChart trend={data.trend} bestDay={data.bestDay} className="lg:col-span-2" />
        <CategoryPerformanceChart categories={data.categories} />
      </div>

      <div className="grid min-w-0 gap-2.5 md:grid-cols-2 lg:min-h-0 lg:flex-[1.05]">
        <TopArticlesCard products={data.products.rows} search={search} />
        <ChannelPerformanceCard channels={data.events.channels} />
      </div>
    </div>
  )
}
