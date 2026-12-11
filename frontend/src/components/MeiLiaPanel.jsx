import { useEffect, useMemo, useRef, useState } from 'react'
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../lib/format'
import { formatNullable, formatRatio } from '../lib/dashboardFormat'
import { buildKpiMetrics } from '../lib/kpiMetrics'
import { LiaAvatar } from './InsightCards'

const SUGGESTIONS = [
  'Ventas y estacionalidad',
  '¿Y el margen?',
  'Productos sin costo',
  'Rotación y GMROI',
  'Canales y eventos',
  'Demografía y edades',
  'Acciones recomendadas',
  'Top productos',
]

function categoryShare(category, categories) {
  const total = categories.reduce((sum, item) => sum + (item.revenue ?? 0), 0)
  return total > 0 ? ((category.revenue ?? 0) / total) * 100 : null
}

function topBy(items, getter, limit = 3) {
  return [...items].sort((a, b) => (getter(b) ?? -Infinity) - (getter(a) ?? -Infinity)).slice(0, limit)
}

function formatRangeLabel(date) {
  if (!date) return ''
  return `(${date})`
}

function buildReading(data) {
  if (!data) {
    return ['Todavía no recibí los datos procesados. Cuando carguen, te cuento qué veo.']
  }

  const trend = data.trend ?? []
  const categories = data.categories ?? []
  const products = data.products?.rows ?? []
  const inventory = data.inventory
  const demographics = data.demographics
  const topCategory = [...categories].filter((category) => (category.revenue ?? 0) > 0).sort((a, b) => b.revenue - a.revenue)[0]
  const leader = [...products].sort((a, b) => (b.revenue ?? -Infinity) - (a.revenue ?? -Infinity))[0]
  const bestDay = data.bestDay
  const totalRevenue = data.kpis?.totalRevenue ?? 0
  const totalUnits = data.events?.totalUnits ?? data.kpis?.totalUnits ?? 0
  const averageTicket = data.events?.averageTicket ?? data.kpis?.averageTicket ?? null
  const margin = formatNullable(data.kpis?.marginPct, formatPercent, 'sin dato')
  const alerts = data.alertCategories?.length ?? 0
  const productAlerts = data.products?.underThreshold?.length ?? 0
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
    `${alerts > 0 ? `Detecto ${formatNumber(alerts)} categorías con margen bajo el 45% (${formatNumber(productAlerts)} productos en total). ` : 'No veo categorías con margen bajo en este recorte. '}${noCost > 0 ? `Hay ${formatNumber(noCost)} productos sin costo, así que no les calculo margen para no inventar datos. ` : ''}${quiebres > 0 ? `También aparecen ${formatNumber(quiebres)} SKUs en quiebre de stock.` : 'No hay quiebres de stock registrados en el catálogo filtrado.'}`,
  )
  lines.push(
    `${inventory ? `En inventario, la rotación global es ${formatNullable(data.kpis?.rotation, formatRatio, 'sin dato')} y el GMROI ${formatNullable(data.kpis?.gmroi, formatRatio, 'sin dato')}, con ${formatNumber(inventory.skusWithStock)} SKUs con stock. ` : ''}${demographics?.kpis ? `La cobertura demográfica alcanza ${formatNumber(demographics.kpis.eventsWithData)}/${formatNumber(demographics.kpis.totalEvents)} eventos y el tramo de mayor peso es ${demographics.kpis.maxShareAge || 'sin dato'}.` : ''}`.trim(),
  )
  return lines
}

function answerQuestion(question, data) {
  if (!data) {
    return 'Todavía no tengo datos procesados para responder. Cuando carguen, te muestro la lectura real del recorte.'
  }

  const q = question.toLowerCase()
  const categories = data.categories ?? []
  const products = data.products?.rows ?? []
  const inventory = data.inventory
  const demographics = data.demographics
  const metrics = buildKpiMetrics(data)
  const trend = data.trend ?? []
  const totalRevenue = data.kpis?.totalRevenue ?? 0
  const totalUnits = data.events?.totalUnits ?? data.kpis?.totalUnits ?? 0
  const averageTicket = data.events?.averageTicket ?? data.kpis?.averageTicket ?? null
  const topCategory = [...categories].filter((category) => (category.revenue ?? 0) > 0).sort((a, b) => b.revenue - a.revenue)[0]
  const topProducts = topBy(products.filter((product) => (product.revenue ?? 0) > 0), (product) => product.revenue)
  const alerts = data.alertCategories ?? []
  const productAlerts = data.products?.underThreshold ?? []
  const noCost = data.products?.withoutCost ?? []
  const quiebres = products.filter((product) => product.stock === 0).length

  if (q.includes('sin costo') || q.includes('falta costo') || q.includes('falta de costo') || q.includes('costos pendientes')) {
    if (!noCost.length) return 'No veo productos sin costo en este recorte: todos tienen costo unitario cargado.'
    const preview = noCost.slice(0, 3).map((product) => product.label || product.name).join(', ')
    return `Hay ${formatNumber(noCost.length)} productos sin costo. No les calculo margen para no inventar valores${preview ? `; por ejemplo: ${preview}` : ''}. Lo primero sería completar ese dato para poder evaluarlos contra el umbral del 45%.`
  }

  if (q.includes('demograf') || q.includes('edad') || q.includes('público') || q.includes('publico') || q.includes('afluencia') || q.includes('audiencia') || q.includes('tramo')) {
    if (!demographics?.kpis) return 'No hay datos demográficos disponibles para los filtros actuales.'
    const kpis = demographics.kpis
    const topAges = topBy(demographics.byAge ?? [], (entry) => entry.sharePct, 2)
    return `El dataset demográfico tiene ${formatNumber(kpis.records)} registros y cubre ${formatNumber(kpis.eventsWithData)}/${formatNumber(kpis.totalEvents)} eventos (${formatNullable(kpis.coveragePct, formatPercent, 'sin dato')}). El tramo de mayor peso es ${kpis.maxShareAge || 'sin dato'} en ${kpis.maxShareEvent || 'sin evento'} con ${formatNullable(kpis.maxShare, formatPercent, 'sin dato')}. ${topAges.length ? `Los tramos reales más presentes son ${topAges.map((entry) => `${entry.age} (${formatPercent(entry.sharePct)})`).join(' y ')}. ` : ''}Ojo: el dataset declara solo ${formatNumber(kpis.ageBands)} tramos etarios; la serie 0 a +8 del gráfico completa los faltantes de forma estimada. Tampoco incluye país ni región.`
  }

  if (q.includes('rotaci') || q.includes('gmroi') || q.includes('inventario') || q.includes('capital')) {
    const bestGmroi = topBy(inventory?.gmroiCategories ?? [], (category) => category.gmroi, 2)
    return `La rotación global es ${formatNullable(data.kpis?.rotation, formatRatio, 'sin dato')} y el GMROI ${formatNullable(data.kpis?.gmroi, formatRatio, 'sin dato')}, calculados solo sobre categorías con costo. Hay ${formatNumber(inventory?.totalStock ?? 0)} unidades de stock final (${formatNumber(inventory?.skusWithStock ?? 0)} SKUs con stock) y ${formatCurrency(inventory?.totalInventoryCost ?? 0)} de capital en inventario. ${bestGmroi.length ? `Las categorías con mejor GMROI son ${bestGmroi.map((category) => `${category.category} (${formatRatio(category.gmroi)})`).join(' y ')}. ` : ''}${quiebres > 0 ? `Registro ${formatNumber(quiebres)} SKUs en quiebre.` : 'No hay quiebres de stock en el catálogo filtrado.'}`
  }

  if (q.includes('canal') || q.includes('evento') || q.includes('punto')) {
    const channels = data.events?.channels ?? []
    const channelTotal = channels.reduce((sum, channel) => sum + (channel.revenue ?? 0), 0)
    const topChannel = channels[0]
    const topEvent = data.events?.rows?.[0]
    const channelPart = topChannel
      ? `El canal con más ventas es ${topChannel.name} (${formatCurrency(topChannel.revenue)}, ${formatPercent(channelTotal > 0 ? (topChannel.revenue / channelTotal) * 100 : 0)} del total)`
      : ''
    const eventPart = topEvent ? `y el evento líder es ${topEvent.name} con ${formatCurrency(topEvent.revenue)} y ${formatNumber(topEvent.tickets)} tickets` : ''
    const activePart = data.events ? `${formatNumber(data.events.count)} de ${formatNumber(data.events.totalEvents)} eventos registran ventas` : ''
    return [channelPart, eventPart, activePart].filter(Boolean).join('. ').trim() || 'No hay ventas por canal ni por evento en este recorte.'
  }

  if (q.includes('acción') || q.includes('accion') || q.includes('recomend') || q.includes('alerta') || q.includes('promo')) {
    const recommendations = data.recommendations ?? []
    const blocked = recommendations.filter((item) => item.status === 'Sin costo / No calculado').length
    const lowMargin = recommendations.filter((item) => item.status === 'Margen bajo (<45%)').length
    const alertPreview = alerts.slice(0, 3).map((category) => `${category.category} (${formatPercent(category.marginPct)})`).join(', ')
    return `Con el recorte actual hay ${formatNumber(data.quality?.activeProducts ?? products.length)} productos activos. ${alerts.length ? `Priorizaría ${formatNumber(alerts.length)} categorías bajo el 45%: ${alertPreview}. ` : ''}${blocked ? `Además, ${formatNumber(blocked)} productos sin costo bloquean cualquier decisión de promo. ` : ''}${lowMargin ? `${formatNumber(lowMargin)} productos tienen margen bajo el umbral. ` : ''}${quiebres > 0 ? `Revisaría también ${formatNumber(quiebres)} SKUs en quiebre.` : 'No hay quiebres de stock para reponer.'}`
  }

  if (q.includes('margen') || q.includes('rentab')) {
    return `El margen bruto del recorte es ${formatNullable(data.kpis?.marginPct, formatPercent, 'sin dato')}, calculado sobre categorías con costo. Hay ${formatNumber(alerts.length)} categorías bajo el 45% y ${formatNumber(productAlerts.length)} productos en esa condición${noCost.length ? `, más ${formatNumber(noCost.length)} productos sin costo que dejo fuera del cálculo` : ''}.`
  }

  if (q.includes('estacional') || q.includes('temporada') || q.includes('venta') || q.includes('factur') || q.includes('ticket') || q.includes('unidad') || q.includes('pico')) {
    const firstDay = trend[0]?.label
    const lastDay = trend[trend.length - 1]?.label
    const variation = metrics.revenue.variation
    const variationText = variation === null || variation === undefined
      ? 'No hay suficientes días para comparar mitades del período.'
      : `La facturación ${variation < 0 ? 'cae' : 'sube'} ${formatPercent(Math.abs(variation))} en la segunda mitad frente a la primera.`
    return `Las ventas son ${formatCurrency(totalRevenue)} en ${formatNumber(trend.length)} días con venta ${formatRangeLabel(firstDay && lastDay ? `${firstDay} a ${lastDay}` : '')}, ${formatNumber(totalUnits)} unidades y un ticket promedio de ${formatNullable(averageTicket, formatCurrency, 'sin dato')}. ${data.bestDay ? `El pico diario fue ${data.bestDay.label} con ${formatCurrency(data.bestDay.revenue)}. ` : ''}${variationText}`
  }

  if (q.includes('producto') || q.includes('artículo') || q.includes('articulo') || q.includes('top') || q.includes('vendido')) {
    if (!topProducts.length) return 'No hay productos con ventas en este recorte.'
    const byUnits = topBy(products.filter((product) => (product.units ?? 0) > 0), (product) => product.units)
    const mentionUnits = byUnits.length && byUnits[0].key !== topProducts[0].key
      ? ` Por unidades, el líder es ${byUnits[0].label || byUnits[0].name} con ${formatNumber(byUnits[0].units)} u.`
      : ''
    return `Los que más facturan en este recorte son ${topProducts.map((product) => `${product.label || product.name} (${formatCompactCurrency(product.revenue)})`).join(', ')}.${mentionUnits}`
  }

  if (q.includes('stock') || q.includes('quiebre') || q.includes('logíst') || q.includes('logistic')) {
    return `El stock final es ${formatNumber(inventory?.totalStock ?? 0)} unidades sobre ${formatNumber(inventory?.skusWithStock ?? 0)} SKUs con stock. Registro ${formatNumber(quiebres)} quiebres en el catálogo filtrado.`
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

  const ask = (question) => {
    setMessages((current) => [...current, { role: 'user', text: question }, { role: 'ai', text: answerQuestion(question, data) }])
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
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => ask(suggestion)}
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
