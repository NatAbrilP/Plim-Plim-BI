import { formatNumber, formatPercent } from '../lib/format'
import { buildKpiMetrics } from '../lib/kpiMetrics'
import { DashboardPanel } from './DashboardPanel'
import { LiaAvatar } from './InsightCards'
import { MetricCards } from './MetricCards'

function MeiLiaPostits({ data }) {
  const { alertCategories, noCostProducts, products } = data
  const metrics = buildKpiMetrics(data)
  const variation = metrics.revenue.variation
  const best = products.bestSeller
  const worst = products.worstSeller
  const notes = []

  if (alertCategories.length) {
    const preview = alertCategories.slice(0, 3).map((category) => `${category.category} (${formatPercent(category.marginPct)})`).join(', ')
    notes.push({
      tone: 'rose',
      tag: 'Margen en riesgo',
      body: `Revisar precio o costo en ${formatNumber(alertCategories.length)} categorías bajo 45%: ${preview}.`,
    })
  }

  if (variation !== null && variation !== undefined) {
    notes.push({
      tone: variation < 0 ? 'rose' : 'sky',
      tag: variation < 0 ? 'Caída de ventas' : 'Impulso de ventas',
      body: `La facturación ${variation < 0 ? 'cae' : 'sube'} ${formatPercent(Math.abs(variation))} en la segunda mitad del período frente a la primera.`,
    })
  }

  if (best && worst && best.key !== worst.key) {
    notes.push({
      tone: 'gold',
      tag: 'Combo sugerido',
      body: `Impulsar ${worst.label} junto a ${best.label} para mover el de menor rotación con el producto estrella.`,
    })
  }

  if (noCostProducts.length) {
    notes.push({
      tone: 'pink',
      tag: 'Costos pendientes',
      body: `${formatNumber(noCostProducts.length)} productos sin costo: su margen queda sin calcular hasta completar el dato.`,
    })
  }

  return (
    <DashboardPanel
      title="Post-its de Mei lIA"
      subtitle="Hallazgos y acciones clave derivados de los datos filtrados."
      tooltip="Resume hallazgos y acciones sugeridas a partir de los datos y ayuda a decidir por dónde empezar.\n(Se construye con margen, variación de ventas y costos faltantes del recorte.)"
      action={<span className="chip chip-warn">IA asistida</span>}
      className="h-full border-[var(--pink)]/30 bg-gradient-to-br from-[var(--accent-soft)] via-transparent to-[var(--pink)]/10"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <div className="flex items-start gap-2.5">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-[var(--pink)]/30">
            <LiaAvatar className="h-full w-full" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base font-black tracking-tight text-strong">
              Mei l<span className="text-[var(--pink)]">IA</span>
            </p>
            <p className="text-[0.68rem] font-semibold text-faint">Notas accionables · filtros activos aplicados</p>
          </div>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-1.5 overflow-auto sm:grid-cols-2">
          {notes.map((note) => (
            <div key={note.tag} className={`mei-postit mei-postit-${note.tone} rotate-0`}>
              <p className="text-[0.64rem] font-black uppercase tracking-[0.12em] text-strong">{note.tag}</p>
              <p className="text-[0.72rem] font-semibold leading-snug text-body">{note.body}</p>
            </div>
          ))}
          {!notes.length ? (
            <div className="mei-postit mei-postit-sky sm:col-span-2">
              <p className="text-[0.64rem] font-black uppercase tracking-[0.12em] text-strong">Sin alertas críticas</p>
              <p className="text-[0.72rem] font-semibold leading-snug text-body">No hay margen bajo ni costos pendientes en el recorte actual.</p>
            </div>
          ) : null}
        </div>
      </div>
    </DashboardPanel>
  )
}

function MarginAlertsList({ data }) {
  const { products } = data
  const under = [...(products.underThreshold || [])].sort((a, b) => (a.marginPct ?? Infinity) - (b.marginPct ?? Infinity))
  const noCost = (products.withoutCost || []).filter((product) => !under.some((item) => item.key === product.key))
  const totalAlerts = under.length + noCost.length
  const rows = [...under, ...noCost].slice(0, 12)
  const visibleAlerts = rows.length
  const hiddenAlerts = Math.max(0, totalAlerts - visibleAlerts)

  return (
    <DashboardPanel
      title="Alertas de margen por producto"
      subtitle="Ordenadas por margen en peligro; los productos sin costo se listan al final."
      tooltip="Prioriza productos con margen bajo o sin costo y ayuda a ordenar la revisión comercial.\n(Cálculo: margen real ascendente; sin costo al final.)"
      action={<span className={`chip ${totalAlerts ? 'chip-danger' : 'chip-success'}`}>{totalAlerts ? `${formatNumber(totalAlerts)} para revisar` : 'Sin alertas'}</span>}
      className="h-full"
    >
      {rows.length ? (
        <div className="min-h-0 flex-1 space-y-1 overflow-auto pr-1">
          {rows.map((product, index) => {
            const pendingCost = product.marginPct === null || product.marginPct === undefined
            return (
              <div key={product.key || product.id} className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-2 py-1.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--surface-strong)] text-[0.62rem] font-black text-muted">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.74rem] font-bold leading-tight text-strong">{product.label || product.name}</p>
                  <p className="truncate text-[0.62rem] font-semibold text-faint">{product.category || 'Sin categoría'} · {formatNumber(product.units)} u.</p>
                </div>
                <span className={`chip shrink-0 !px-1.5 !py-0.5 !text-[0.62rem] ${pendingCost ? 'chip-warn' : 'chip-danger'}`}>
                  {pendingCost ? 'Sin costo' : formatPercent(product.marginPct)}
                </span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="empty-state min-h-[180px] flex-1 lg:min-h-0">Sin productos en alerta para los filtros actuales.</div>
      )}
      {totalAlerts ? (
        <p className="mt-1 shrink-0 text-[0.66rem] font-semibold leading-snug text-faint">
          Mostrando {formatNumber(visibleAlerts)} de {formatNumber(totalAlerts)} alertas{hiddenAlerts ? ` · ${formatNumber(hiddenAlerts)} adicionales fuera de la lista` : ''}.
        </p>
      ) : null}
    </DashboardPanel>
  )
}

export function AlertsView({ data }) {
  const { quality } = data

  return (
    <div className="flex min-w-0 flex-col gap-2 lg:flex-1">
      <MetricCards
        gridClassName="grid-cols-1"
        items={[
          { label: 'Cantidad de productos activos', value: formatNumber(quality.activeProducts), detail: 'Catálogo filtrado vigente', accent: 'var(--accent)', tooltip: 'Mide el tamaño del catálogo vigente y ayuda a contextualizar el alcance de las alertas.\n(Cálculo: productos activos del catálogo filtrado.)' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-2 lg:min-h-0 lg:flex-1 lg:grid-cols-2">
        <MeiLiaPostits data={data} />
        <MarginAlertsList data={data} />
      </div>
    </div>
  )
}
