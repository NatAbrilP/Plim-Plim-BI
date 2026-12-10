import { MetricTooltip } from './MetricTooltip'

export function DashboardPanel({ title, subtitle, action, children, className = '', tooltip, accent }) {
  const accentColor = accent || 'var(--panel-accent, var(--accent))'
  return (
    <section className={`surface-card relative flex min-h-0 min-w-0 max-w-full flex-col rounded-2xl p-3 transition duration-300 hover:border-[var(--border-strong)] sm:p-3.5 ${className}`}>
      <span className="pointer-events-none absolute left-3 right-3 top-0 h-0.5 rounded-full" style={{ background: `linear-gradient(90deg, ${accentColor}, transparent 78%)` }} />
      <div className="mb-2 flex min-w-0 shrink-0 flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="panel-title break-words">
            {tooltip ? <MetricTooltip label={title} text={tooltip}>{title}</MetricTooltip> : title}
          </h2>
          {subtitle ? <p className="panel-subtitle mt-0.5 break-words text-[0.74rem] leading-snug text-muted">{subtitle}</p> : null}
        </div>
        {action ? <div className="min-w-0 max-w-full shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  )
}

export function TooltipShell({ title, children }) {
  return (
    <div className="surface-raised rounded-xl px-2.5 py-2 text-[0.78rem]">
      <p className="font-black text-strong">{title}</p>
      <div className="mt-1 space-y-0.5 text-muted">{children}</div>
    </div>
  )
}
