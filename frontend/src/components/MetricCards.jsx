import { MetricTooltip } from './MetricTooltip'

export function MetricCards({ items, gridClassName = 'sm:grid-cols-2 lg:grid-cols-4' }) {
  return (
    <div className={`grid shrink-0 grid-cols-1 gap-2 ${gridClassName}`}>
      {items.map((item) => {
        const accent = item.accent || 'var(--accent)'
        return (
          <article key={item.label} className="surface-card relative flex min-h-[86px] min-w-0 flex-col rounded-2xl px-3 py-2.5 transition duration-300 hover:border-[var(--border-strong)]">
            <span className="absolute left-3 right-3 top-0 h-0.5 rounded-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent 78%)` }} />
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 break-words text-[0.64rem] font-black uppercase leading-tight tracking-[0.12em] text-muted">
                {item.tooltip ? <MetricTooltip label={item.label} text={item.tooltip}>{item.label}</MetricTooltip> : item.label}
              </p>
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
            </div>
            <p className="stat-value mt-1.5 break-words text-lg sm:text-xl">{item.value}</p>
            {item.detail ? <p className="mt-auto break-words pt-1 text-[0.70rem] font-semibold leading-snug text-faint">{item.detail}</p> : null}
          </article>
        )
      })}
    </div>
  )
}
