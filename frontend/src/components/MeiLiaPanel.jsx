import { useEffect, useMemo, useRef, useState } from 'react'
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { formatNullable } from '../lib/dashboardFormat'
import { LiaAvatar } from './InsightCards'

function categoryShare(category, categories) {
  const total = categories.reduce((sum, item) => sum + (item.revenue ?? 0), 0)
  return total > 0 ? ((category.revenue ?? 0) / total) * 100 : null
}

function buildReading(data) {
  if (!data) {
    return ['Todavía no recibí los datos procesados. Cuando carguen, te cuento qué veo.']
  }

  const trend = data.trend ?? []
  const categories = data.categories ?? []
  const products = data.products?.rows ?? []
  const topCategory = [...categories].filter((category) => (category.revenue ?? 0) > 0).sort((a, b) => b.revenue - a.revenue)[0]
  const leader = [...products].sort((a, b) => (b.revenue ?? -Infinity) - (a.revenue ?? -Infinity))[0]
  const bestDay = data.bestDay
  const totalRevenue = data.kpis?.totalRevenue ?? 0
  const totalUnits = data.events?.totalUnits ?? data.kpis?.totalUnits ?? 0
  const averageTicket = data.events?.averageTicket ?? data.kpis?.averageTicket ?? null
  const margin = formatNullable(data.kpis?.marginPct, formatPercent, 'sin dato')
  const alerts = data.kpis?.alertCount ?? 0
  const noCost = data.products?.withoutCost?.length ?? data.noCostProducts?.length ?? 0
  const quiebres = products.filter((product) => product.stock === 0).length

  if (!trend.length && totalRevenue === 0) {
    return ['Con los filtros activos no veo ventas. Probá ampliar el rango o quitar algún filtro para recuperar la lectura.']
  }

  const lines = []
  lines.push(`Con el recorte actual veo ${formatCurrency(totalRevenue)} en ventas y ${formatNumber(totalUnits)} unidades. El ticket promedio es ${formatNullable(averageTicket, formatCurrency, 'sin dato')} y el margen bruto ${margin}.`)
  lines.push(
    `${topCategory ? `La categoría líder es ${topCategory.category} con ${formatPercent(categoryShare(topCategory, categories))} del mix. ` : ''}${bestDay ? `El mejor día fue ${bestDay.label} con ${formatCompactCurrency(bestDay.revenue)}. ` : ''}${leader?.label ? `El artículo más vendido es ${leader.label}.` : ''}`.trim(),
  )
  lines.push(
    `${alerts > 0 ? `Detecto ${formatNumber(alerts)} alertas de margen bajo. ` : 'No veo alertas de margen bajo en este recorte. '}${noCost > 0 ? `Hay ${formatNumber(noCost)} productos sin costo, así que no les calculo margen para no inventar datos. ` : ''}${quiebres > 0 ? `También aparecen ${formatNumber(quiebres)} SKUs en quiebre de stock.` : 'No hay quiebres de stock registrados en el catálogo filtrado.'}`,
  )
  return lines
}

function answerQuestion(question, data) {
  const q = question.toLowerCase()
  const categories = data?.categories ?? []
  const products = data?.products?.rows ?? []
  const topCategory = [...categories].filter((category) => (category.revenue ?? 0) > 0).sort((a, b) => b.revenue - a.revenue)[0]
  const topProducts = [...products].sort((a, b) => (b.revenue ?? -Infinity) - (a.revenue ?? -Infinity)).slice(0, 3)
  const alerts = data?.kpis?.alertCount ?? 0
  const noCost = data?.products?.withoutCost?.length ?? 0
  const inventory = data?.inventory
  const quiebres = products.filter((product) => product.stock === 0).length

  if (q.includes('margen') || q.includes('rentab')) {
    return `El margen bruto del recorte es ${formatNullable(data?.kpis?.marginPct, formatPercent, 'sin dato')}. Hay ${formatNumber(alerts)} alertas por debajo del 45%${noCost ? ` y ${formatNumber(noCost)} productos sin costo que dejo fuera del cálculo` : ''}.`
  }
  if (q.includes('stock') || q.includes('invent') || q.includes('quiebre') || q.includes('logíst') || q.includes('logistic')) {
    return `El stock final es ${formatNumber(inventory?.totalStock ?? 0)} unidades sobre ${formatNumber(inventory?.skusWithStock ?? 0)} SKUs con stock. Registro ${formatNumber(quiebres)} quiebres en el catálogo filtrado.`
  }
  if (q.includes('producto') || q.includes('artículo') || q.includes('articulo') || q.includes('top')) {
    if (!topProducts.length) return 'No hay productos con ventas en este recorte.'
    return `Los que más facturan en este recorte son ${topProducts.map((product) => `${product.label || product.name} (${formatCompactCurrency(product.revenue)})`).join(', ')}.`
  }
  if (q.includes('venta') || q.includes('factur') || q.includes('ticket') || q.includes('cuánto') || q.includes('cuanto')) {
    return `Las ventas del recorte son ${formatCurrency(data?.kpis?.totalRevenue ?? 0)}, con ${formatNumber(data?.events?.totalUnits ?? 0)} unidades y un ticket promedio de ${formatNullable(data?.events?.averageTicket, formatCurrency, 'sin dato')}.`
  }
  if (q.includes('canal') || q.includes('punto') || q.includes('evento')) {
    const topChannel = data?.events?.channels?.[0]
    const topEvent = data?.events?.rows?.[0]
    return `${topChannel ? `El canal con más ventas es ${topChannel.name} (${formatCurrency(topChannel.revenue)}). ` : ''}${topEvent ? `El evento líder es ${topEvent.name} con ${formatCurrency(topEvent.revenue)}.` : ''}`.trim() || 'No hay ventas por canal en este recorte.'
  }
  if (topCategory) {
    return `La categoría líder es ${topCategory.category}, con ${formatPercent(categoryShare(topCategory, categories))} del mix y ${formatCurrency(topCategory.revenue)} de facturación.`
  }
  return 'Con los filtros actuales no tengo suficiente detalle para responder eso. Probá ampliar el rango o quitar un filtro.'
}

export function MeiLiaPanel({ data, onClose }) {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState([])
  const listRef = useRef(null)
  const reading = useMemo(() => buildReading(data), [data])

  useEffect(() => {
    const node = listRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages])

  const send = (event) => {
    event.preventDefault()
    const question = draft.trim()
    if (!question) return
    setMessages((current) => [...current, { role: 'user', text: question }, { role: 'ai', text: answerQuestion(question, data) }])
    setDraft('')
  }

  return (
    <aside className="surface-card flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl">
      <header className="flex items-start justify-between gap-2 border-b border-[var(--border)] px-3 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="relative">
            <LiaAvatar className="h-10 w-10 ring-1 ring-[var(--accent-border)]" />
            <span className="pulse-dot absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface-strong)] bg-[var(--success)]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-black tracking-tight text-strong">
              Mei l<span className="text-[var(--pink)]">IA</span>
            </p>
            <p className="truncate text-[0.76rem] font-semibold text-muted">Asistente de Datos</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="chip chip-success !px-2 !py-0.5 !text-[0.68rem]">En línea</span>
          <button type="button" onClick={onClose} aria-label="Cerrar panel de Mei lIA" className="icon-btn !h-7 !w-7 xl:hidden">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
      </header>

      <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
        <div className="mei-bubble mei-bubble-user">¿Qué ves en los datos?</div>
        {reading.map((line, index) => (
          <p key={index} className="mei-bubble mei-bubble-ai">{line}</p>
        ))}

        {messages.map((message, index) => (
          <p key={`${message.role}-${index}`} className={`mei-bubble ${message.role === 'user' ? 'mei-bubble-user' : 'mei-bubble-ai'}`}>
            {message.text}
          </p>
        ))}
      </div>

      <div className="border-t border-[var(--border)] px-3 py-2.5">
        <div className="mb-2 flex flex-wrap gap-1">
          {['¿Y el margen?', '¿Qué pasa con el stock?', 'Top productos'].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setMessages((current) => [...current, { role: 'user', text: suggestion }, { role: 'ai', text: answerQuestion(suggestion, data) }])}
              className="chip !py-1 !text-[0.70rem] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
            >
              {suggestion}
            </button>
          ))}
        </div>
        <form onSubmit={send} className="flex items-center gap-1.5">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Preguntale a Mei lIA..."
            aria-label="Preguntale a Mei lIA"
            className="field !py-2 !text-[0.86rem]"
          />
          <button type="submit" disabled={!draft.trim()} aria-label="Enviar pregunta" className="btn btn-primary !h-9 !w-9 !shrink-0 !p-0">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
          </button>
        </form>
        <p className="mt-1.5 text-[0.68rem] font-medium text-faint">Respuestas calculadas con los datos filtrados. No se inventan valores.</p>
      </div>
    </aside>
  )
}
