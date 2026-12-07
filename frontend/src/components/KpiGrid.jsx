import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../lib/format'

const icons = {
  revenue: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M7 9h.01M17 15h.01" /></>,
  units: <><path d="m21 8-9-5-9 5 9 5 9-5Z" /><path d="m3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></>,
  ticket: <><path d="M4 5h16v5a2 2 0 0 0 0 4v5H4v-5a2 2 0 0 0 0-4V5Z" /><path d="M9 9h6M9 13h6M9 17h3" /></>,
  margin: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
  compliance: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  blocked: <><path d="M12 3 3 20h18L12 3Z" /><path d="M12 9v5M12 17h.01" /></>,
}

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

function KpiCard({ icon, label, value, detail, accent, children }) {
  return (
    <article className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_-35px_rgba(15,23,42,0.55)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">{label}</p>
          <p className="mt-2 truncate text-2xl font-black tracking-tight text-slate-900">{value}</p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ color: accent, backgroundColor: `${accent}14` }}>
          <Icon name={icon} />
        </span>
      </div>
      <div className="mt-2 text-xs font-medium text-slate-500">{detail}</div>
      {children}
    </article>
  )
}

export function KpiGrid({ kpis, blockedStats }) {
  const complianceWidth = Math.min(100, Math.max(0, kpis.compliance))
  const complianceColor = kpis.compliance >= 100 ? '#6CB33F' : kpis.compliance >= 60 ? '#0072CE' : '#E61C24'

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <KpiCard
        icon="revenue"
        label="Facturación neta"
        value={formatCurrency(kpis.revenue)}
        detail={`${formatCompactCurrency(kpis.metaRevenue)} meta · ${formatCompactCurrency(kpis.discounts)} desc.`}
        accent="#0072CE"
      />
      <KpiCard
        icon="units"
        label="Unidades vendidas"
        value={formatNumber(kpis.units)}
        detail={`Meta ${formatNumber(kpis.metaUnits)} u.`}
        accent="#6CB33F"
      />
      <KpiCard
        icon="ticket"
        label="Ticket promedio"
        value={formatCurrency(kpis.ticketAverage)}
        detail={`${formatNumber(kpis.tickets)} tickets emitidos`}
        accent="#FFD200"
      />
      <KpiCard
        icon="margin"
        label="Margen bruto"
        value={formatPercent(kpis.marginPct)}
        detail={`Cobertura de costos ${formatPercent(kpis.costCoverage)}`}
        accent="#0072CE"
      />
      <KpiCard
        icon="compliance"
        label="Cumplimiento"
        value={formatPercent(kpis.compliance)}
        detail={`${formatCompactCurrency(kpis.revenue)} de ${formatCompactCurrency(kpis.metaRevenue)}`}
        accent={complianceColor}
      >
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${complianceWidth}%`, backgroundColor: complianceColor }} />
        </div>
      </KpiCard>
      <KpiCard
        icon="blocked"
        label="Promos bloqueadas"
        value={formatNumber(blockedStats.total)}
        detail={`${formatNumber(blockedStats.missingCost)} sin costo · ${formatNumber(blockedStats.lowMargin)} margen bajo`}
        accent="#E61C24"
      />
    </section>
  )
}
