import { loadDatasets } from '../services/plimApi'
import { MARGIN_THRESHOLD } from '../config/dataMapping'
import { AGE_BAND_LABELS, formatAgeRange } from './age'

export const AGE_RANGES = AGE_BAND_LABELS
export { MARGIN_THRESHOLD }

const sum = (items, getter) => items.reduce((total, item) => total + (getter(item) || 0), 0)

function groupLines(lines) {
  return lines.reduce((groups, line) => {
    const key = line.producto_id
    if (!groups.has(key)) {
      groups.set(key, {
        id: key,
        nombre: line.producto?.nombre || 'Producto sin nombre',
        edad: formatAgeRange(line.edad),
        categoria: line.producto?.categoria || 'Sin categoría',
        revenue: 0,
        units: 0,
      })
    }
    const product = groups.get(key)
    product.revenue += line.revenue
    product.units += line.cantidad
    return groups
  }, new Map())
}

function isBlockedRecommendation(item) {
  const cost = item.costo_unitario_sim
  const price = item.precio_num
  const margin = cost !== null && price ? ((price - cost) / price) * 100 : null
  return {
    blocked: String(item.accion_recomendada || '').startsWith('BLOQUEADO') || cost === null || (margin !== null && margin < MARGIN_THRESHOLD),
    margin,
  }
}

function buildModel(payload) {
  const {
    eventos = [],
    kpis_evento = [],
    catalogo_enriquecido = [],
    ventas = [],
    detalle_ventas = [],
    demografia_evento = [],
    canales = [],
    recomendaciones_productos = [],
  } = payload.datasets || {}

  const events = [...eventos].sort((a, b) => String(a.evento_id).localeCompare(String(b.evento_id)))
  const channels = [...canales].sort((a, b) => String(a.canal_id).localeCompare(String(b.canal_id)))
  const products = catalogo_enriquecido
  const productsById = new Map(products.map((product) => [String(product.product_id), product]))
  const channelsById = new Map(channels.map((channel) => [String(channel.canal_id), channel]))
  const kpisByEvent = new Map(kpis_evento.map((kpi) => [String(kpi.evento_id), kpi]))
  const ventasById = new Map(ventas.map((venta) => [String(venta.venta_id), venta]))

  const allLines = detalle_ventas
    .map((detail) => {
      const sale = ventasById.get(String(detail.venta_id))
      if (!sale) return null
      const product = productsById.get(String(detail.product_id))
      const quantity = detail.cantidad || 0
      const unitPrice = detail.precio_unitario_venta || 0
      const discount = detail.descuento_unitario || 0
      return {
        ...detail,
        venta_id: String(detail.venta_id),
        producto_id: String(detail.product_id),
        evento_id: String(sale.evento_id),
        fecha: sale.fecha,
        cantidad: quantity,
        revenue: quantity * (unitPrice - discount),
        cost: product?.costo_unitario_sim ?? null,
        costo_total: product?.costo_unitario_sim !== null && product?.costo_unitario_sim !== undefined ? quantity * product.costo_unitario_sim : null,
        producto: product,
        edad: product?.rango_etario_objetivo || 'Sin clasificar',
      }
    })
    .filter(Boolean)

  return {
    ...payload,
    events,
    channels,
    products,
    channelsById,
    kpisByEvent,
    recommendations: recomendaciones_productos,
    demografia: demografia_evento,
    allLines,
    eventOptions: events.map((event, index) => ({
      id: String(event.evento_id),
      name: event.nombre_evento,
      channelId: String(event.canal_id),
      channelName: channelsById.get(String(event.canal_id))?.nombre_canal || 'Sin canal',
      code: String.fromCharCode(97 + index),
      description: event.descripcion_escenario,
    })),
    ageOptions: AGE_RANGES,
  }
}

export function createEmptyDashboardModel(meta = {}) {
  return buildModel({
    datasets: {},
    sources: {},
    errors: {},
    fetchedAt: new Date().toISOString(),
    tableCount: 0,
    usingApi: false,
    apiUrl: null,
    ...meta,
  })
}

export async function loadDashboardData() {
  const payload = await loadDatasets()
  return buildModel(payload)
}

export function computeDashboard(model, filters) {
  const { scenario = 'all', channel = 'all', age = 'all' } = filters
  const events = model.events || []
  const ageOk = (line) => age === 'all' || formatAgeRange(line.edad) === age

  const filteredEvents = events.filter((event) => {
    const scenarioOk = scenario === 'all' || String(event.evento_id) === scenario
    const channelOk = channel === 'all' || String(event.canal_id) === channel
    return scenarioOk && channelOk
  })
  const filteredEventIds = new Set(filteredEvents.map((event) => String(event.evento_id)))
  const lines = model.allLines.filter((line) => filteredEventIds.has(line.evento_id) && ageOk(line))

  const revenue = sum(lines, (line) => line.revenue)
  const units = sum(lines, (line) => line.cantidad)
  const discounts = sum(lines, (line) => line.cantidad * (line.descuento_unitario || 0))
  const tickets = new Set(lines.map((line) => line.venta_id)).size
  const linesWithCost = lines.filter((line) => line.cost !== null && line.cost !== undefined)
  const knownRevenue = sum(linesWithCost, (line) => line.revenue)
  const knownCost = sum(linesWithCost, (line) => line.costo_total)
  const costCoverage = revenue > 0 ? (knownRevenue / revenue) * 100 : 0
  const marginPct = knownRevenue > 0 ? ((knownRevenue - knownCost) / knownRevenue) * 100 : 0

  const kpis = filteredEvents.map((event) => model.kpisByEvent.get(String(event.evento_id))).filter(Boolean)
  const metaRevenue = sum(kpis, (kpi) => kpi.meta_facturacion_ars)
  const metaUnits = sum(kpis, (kpi) => kpi.meta_unidades)
  const compliance = metaRevenue > 0 ? (revenue / metaRevenue) * 100 : 0
  const ticketAverage = tickets > 0 ? revenue / tickets : 0

  const dayMap = new Map()
  lines.forEach((line) => {
    if (!dayMap.has(line.fecha)) {
      dayMap.set(line.fecha, { date: line.fecha, revenue: 0, units: 0, ticketIds: new Set() })
    }
    const day = dayMap.get(line.fecha)
    day.revenue += line.revenue
    day.units += line.cantidad
    day.ticketIds.add(line.venta_id)
  })
  const trend = [...dayMap.values()]
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
    .map((day) => ({ date: day.date, revenue: day.revenue, units: day.units, tickets: day.ticketIds.size }))

  const ageMix = model.ageOptions.map((range) => {
    const rangeLines = lines.filter((line) => formatAgeRange(line.edad) === range)
    return {
      age: range,
      revenue: sum(rangeLines, (line) => line.revenue),
      units: sum(rangeLines, (line) => line.cantidad),
    }
  })
  const ageRevenueTotal = sum(ageMix, (item) => item.revenue)
  ageMix.forEach((item) => {
    item.share = ageRevenueTotal > 0 ? (item.revenue / ageRevenueTotal) * 100 : 0
  })

  const groupedProducts = [...groupLines(lines).values()].sort((a, b) => b.revenue - a.revenue)
  const topProducts = groupedProducts.slice(0, 6)

  const linesByEvent = new Map()
  model.allLines.filter(ageOk).forEach((line) => {
    if (!linesByEvent.has(line.evento_id)) linesByEvent.set(line.evento_id, [])
    linesByEvent.get(line.evento_id).push(line)
  })

  const scenarioComparison = events.map((event) => {
    const eventId = String(event.evento_id)
    const eventLines = linesByEvent.get(eventId) || []
    const eventRevenue = sum(eventLines, (line) => line.revenue)
    const kpi = model.kpisByEvent.get(eventId)
    const eventMeta = kpi?.meta_facturacion_ars || 0
    const channelId = String(event.canal_id)
    return {
      id: eventId,
      name: event.nombre_evento,
      code: String.fromCharCode(97 + Number(eventId.slice(-1)) - 1),
      channelId,
      channelName: model.channelsById.get(channelId)?.nombre_canal || 'Sin canal',
      revenue: eventRevenue,
      units: sum(eventLines, (line) => line.cantidad),
      margin: kpi?.margen_bruto_pct || 0,
      compliance: eventMeta > 0 ? (eventRevenue / eventMeta) * 100 : 0,
      selected: scenario === eventId,
      inScope: (scenario === 'all' || scenario === eventId) && (channel === 'all' || channel === channelId),
    }
  })

  const soldUnitsByProduct = new Map()
  lines.forEach((line) => {
    soldUnitsByProduct.set(line.producto_id, (soldUnitsByProduct.get(line.producto_id) || 0) + line.cantidad)
  })

  const recommendationRows = model.recommendations
    .filter((item) => age === 'all' || formatAgeRange(item.rango_etario_objetivo) === age)
    .map((item) => {
      const check = isBlockedRecommendation(item)
      const cost = item.costo_unitario_sim
      const price = item.precio_num
      const reason = cost === null || cost === undefined ? 'Falta costo unitario' : check.margin !== null && check.margin < MARGIN_THRESHOLD ? 'Margen bajo (<45%)' : 'Bloqueado'
      return {
        ...item,
        blocked: check.blocked,
        margin: check.margin,
        reason,
        soldUnits: soldUnitsByProduct.get(String(item.product_id)) || 0,
        stock: item.stock_final || 0,
        price,
        cost,
      }
    })

  const blockedPromos = recommendationRows
    .filter((item) => item.blocked)
    .sort((a, b) => b.soldUnits - a.soldUnits || b.stock - a.stock)
  const missingCost = blockedPromos.filter((item) => item.cost === null || item.cost === undefined).length
  const lowMargin = blockedPromos.filter((item) => item.cost !== null && item.cost !== undefined && item.margin !== null && item.margin < MARGIN_THRESHOLD).length

  const actionGroups = [
    { key: 'missing', label: 'Sin costo', color: '#E61C24', count: 0 },
    { key: 'lowMargin', label: 'Margen < 45%', color: '#F59E0B', count: 0 },
    { key: 'restock', label: 'Reponer stock', color: '#0072CE', count: 0 },
    { key: 'promo', label: 'Promo sugerida', color: '#6CB33F', count: 0 },
    { key: 'maintain', label: 'Mantener', color: '#94A3B8', count: 0 },
  ]
  recommendationRows.forEach((item) => {
    if (item.cost === null || item.cost === undefined) actionGroups[0].count += 1
    else if (item.margin !== null && item.margin < MARGIN_THRESHOLD) actionGroups[1].count += 1
    else if (String(item.accion_recomendada || '').startsWith('REBASTECER')) actionGroups[2].count += 1
    else if (String(item.accion_recomendada || '').startsWith('PROMOCIÓN')) actionGroups[3].count += 1
    else actionGroups[4].count += 1
  })

  const totalStock = sum(recommendationRows, (item) => item.stock)
  const activeScenario = scenario === 'all' ? null : model.eventOptions.find((event) => event.id === scenario)

  return {
    filters,
    filteredEvents,
    scopeLabel: {
      scenario: activeScenario ? activeScenario.name : 'Todos los escenarios',
      channel: channel === 'all' ? 'Todos los canales' : model.channelsById.get(channel)?.nombre_canal || channel,
      age: age === 'all' ? 'Todas las edades' : age,
    },
    kpis: {
      revenue,
      units,
      tickets,
      discounts,
      ticketAverage,
      marginPct,
      costCoverage,
      metaRevenue,
      metaUnits,
      compliance,
      totalStock,
    },
    trend,
    ageMix,
    topProducts,
    scenarioComparison,
    recommendationRows,
    blockedPromos,
    blockedStats: { total: blockedPromos.length, missingCost, lowMargin },
    actionGroups,
  }
}
