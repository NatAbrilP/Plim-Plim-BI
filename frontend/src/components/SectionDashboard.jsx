import { AlertsView } from './AlertsView'
import { DemographicsView } from './DemographicsView'
import { EventsView } from './EventsView'
import { InventoryView } from './InventoryView'
import { MetricTooltip } from './MetricTooltip'
import { ProductsView } from './ProductsView'
import { formatNumber } from '../lib/format'

const VIEWS = {
  'inventario-logistica': InventoryView,
  'eventos-ventas': EventsView,
  'publico-demografia': DemographicsView,
  'productos-rentabilidad': ProductsView,
  'recomendaciones-alertas': AlertsView,
}

function sectionSubtitle(section, data) {
  if (section.id !== 'eventos-ventas' || !data?.events) return section.subtitle
  const totalEvents = data.events.totalEvents ?? data.events.all?.length ?? 0
  const activeEvents = data.events.count ?? data.events.rows?.length ?? 0
  if (!totalEvents) return 'Rendimiento de eventos, tickets y ventas por evento.'
  return `Rendimiento de ${formatNumber(totalEvents)} eventos en catálogo (${formatNumber(activeEvents)} con ventas en el recorte), tickets y ventas por evento.`
}

export function SectionDashboard({ section, index, active, officeMode, data, loading, error }) {
  const highlighted = officeMode && active
  const View = VIEWS[section.id]
  const subtitle = sectionSubtitle(section, data)

  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className={`surface-card flex min-w-0 max-w-full flex-col rounded-2xl p-3 transition duration-300 sm:p-3.5 2xl:p-4 lg:flex-1 ${officeMode && !active ? 'opacity-55' : 'opacity-100'}`}
      style={{
        '--panel-accent': section.accent,
        ...(highlighted ? { boxShadow: `0 0 0 1px ${section.accent}66, 0 22px 50px -34px ${section.accent}99` } : {}),
      }}
    >
      <div className="flex shrink-0 flex-col gap-1.5 border-b border-[var(--border)] pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[0.76rem] font-black" style={{ backgroundColor: `${section.accent}26`, border: `1px solid ${section.accent}66`, color: section.accent }}>
            {section.code}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={`${section.id}-title`} className="text-sm font-black tracking-tight text-strong sm:text-base">
                <MetricTooltip label={section.title} text={subtitle}>{section.title}</MetricTooltip>
              </h2>
              <span className="chip !py-0.5 !text-[0.62rem]">Sección {index + 1}</span>
            </div>
            <p className="panel-subtitle mt-0.5 text-[0.74rem] leading-snug text-muted">{subtitle}</p>
          </div>
        </div>
        <span className={`chip shrink-0 self-start sm:self-center ${error ? 'chip-warn' : 'chip-success'}`}>
          {error ? 'Sin conexión a datos' : 'Datos procesados'}
        </span>
      </div>

      <div className="mt-2 flex min-w-0 flex-1 flex-col">
        {loading ? (
          <div className="grid animate-pulse gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3, 4, 5].map((item) => <div key={item} className="surface-soft h-24 rounded-2xl" />)}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[var(--warning-border)] bg-[var(--warning-soft)] p-4 text-sm font-semibold text-[var(--warning)]">
            No se pudieron cargar los datos procesados. {error.message}
          </div>
        ) : View && data ? (
          <View data={data} />
        ) : (
          <div className="rounded-xl border border-[var(--warning-border)] bg-[var(--warning-soft)] p-4 text-sm font-semibold text-[var(--warning)]">
            Esta vista todavía no tiene un tablero conectado.
          </div>
        )}
      </div>
    </section>
  )
}
