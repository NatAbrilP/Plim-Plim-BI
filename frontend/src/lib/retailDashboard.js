import { formatAgeRange } from './age'
import { cleanProductName } from './dashboardFormat'
import { formatShortDate } from './format'

const DATA_BASE = `${import.meta.env.BASE_URL || '/'}data/processed/`

export const MARGIN_THRESHOLD = 45

export const CHART_THEME = {
  blue: '#38bdf8',
  blueStrong: '#0284c7',
  red: '#f87171',
  redStrong: '#dc2626',
  yellow: '#facc15',
  green: '#4ade80',
  pink: '#f472b6',
  teal: '#22d3ee',
  slate: '#94a3b8',
}

export const CATEGORY_PALETTE = [
  CHART_THEME.blue,
  CHART_THEME.yellow,
  CHART_THEME.pink,
  CHART_THEME.red,
  CHART_THEME.teal,
  CHART_THEME.green,
  CHART_THEME.blueStrong,
  CHART_THEME.slate,
]

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(String(value).trim().replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : null
}


function sum(items, getter) {
  return items.reduce((total, item) => total + (getter(item) ?? 0), 0)
}

export function buildProductHighlights(rows) {
  const products = Array.isArray(rows) ? rows : []
  const uniqueProducts = [...new Map(products.map((product) => [
    product.key || product.id || product.label || product.name,
    product,
  ])).values()]
  const withSales = uniqueProducts.filter((product) => product.units !== null && product.units !== undefined && product.units > 0)
  const byLabel = (a, b) => String(a.label || a.name || '').localeCompare(String(b.label || b.name || ''), 'es')

  if (withSales.length === 0) {
    return {
      totalDistinct: uniqueProducts.length,
      withSales: 0,
      bestSeller: null,
      worstSeller: null,
    }
  }

  const best = [...withSales].sort((a, b) => (b.units - a.units) || ((b.revenue ?? -Infinity) - (a.revenue ?? -Infinity)) || byLabel(a, b))[0]
  const worst = [...withSales].sort((a, b) => (a.units - b.units) || ((a.revenue ?? Infinity) - (b.revenue ?? Infinity)) || byLabel(a, b))[0]
  const summarize = (product) => ({
    id: product.id ?? null,
    key: product.key ?? product.label ?? product.name ?? null,
    label: product.label ?? product.name ?? 'Producto sin nombre',
    name: product.name ?? product.label ?? 'Producto sin nombre',
    category: product.category ?? null,
    units: product.units,
    revenue: product.revenue ?? null,
  })

  return {
    totalDistinct: uniqueProducts.length,
    withSales: withSales.length,
    bestSeller: summarize(best),
    worstSeller: summarize(worst),
  }
}

function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"'
        index += 1
      } else if (char === '"') {
        quoted = false
      } else {
        field += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field)
      if (row.some((cell) => String(cell).trim() !== '')) rows.push(row)
      row = []
      field = ''
    } else if (char !== '\r') {
      field += char
    }
  }

  row.push(field)
  if (row.some((cell) => String(cell).trim() !== '')) rows.push(row)

  const headers = (rows.shift() || []).map((header) => header.replace(/^\uFEFF/, '').trim())
  return rows.map((cells) => Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ''])))
}

async function fetchText(name) {
  const response = await fetch(`${DATA_BASE}${name}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`No se pudo cargar ${name} (HTTP ${response.status})`)
  return response.text()
}

async function fetchJson(name) {
  const text = await fetchText(name)
  return JSON.parse(text.replace(/\bNaN\b/g, 'null'))
}

function normalizeDate(value) {
  const raw = String(value || '')
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{1,3})$/)
  if (!match) return raw
  const day = match[3].length === 3 && match[3].startsWith('0') ? match[3].slice(1) : match[3]
  return `${match[1]}-${match[2]}-${day.padStart(2, '0')}`
}

function formatTrendLabel(value) {
  const parsed = new Date(`${value}T12:00:00`)
  return Number.isNaN(parsed.getTime()) ? value : formatShortDate(value)
}

function buildCategoryMetrics(rows) {
  const metrics = rows.map((row) => {
    const revenue = toNumber(row.ingresos_netos) ?? 0
    const totalCost = toNumber(row.costos_totales)
    const grossMargin = toNumber(row.margen_bruto_categoria)
    const inventoryCost = toNumber(row.costo_promedio_inventario)
    const gmroi = toNumber(row.gmroi)
    const hasCost = totalCost !== null && totalCost > 0 && inventoryCost !== null && inventoryCost > 0 && gmroi !== null
    return {
      category: row.categoria || 'Sin categoría',
      revenue,
      units: toNumber(row.unidades_vendidas) ?? 0,
      totalCost,
      grossMargin,
      inventoryCost,
      gmroi,
      marginPct: hasCost && revenue > 0 && grossMargin !== null ? (grossMargin / revenue) * 100 : null,
      rotation: hasCost && inventoryCost > 0 ? totalCost / inventoryCost : null,
      hasCost,
    }
  })

  return metrics
    .map((metric, index) => ({ ...metric, color: CATEGORY_PALETTE[index % CATEGORY_PALETTE.length] }))
    .sort((a, b) => b.revenue - a.revenue)
}

let cache

async function loadRaw() {
  const [report, metricas, ventas, detalle, stock, recomendaciones, catalogoProcesado, catalogoEnriquecido, eventos, canales, demografia] = await Promise.all([
    fetchJson('reporte_control_gestion.json'),
    fetchText('metricas_categoria.csv').then(parseCsv),
    fetchText('ventas.csv').then(parseCsv),
    fetchText('detalle_ventas.csv').then(parseCsv),
    fetchText('stock_final.csv').then(parseCsv),
    fetchText('recomendaciones_productos.csv').then(parseCsv),
    fetchText('catalogo_procesado.csv').then(parseCsv),
    fetchText('catalogo_enriquecido.csv').then(parseCsv),
    fetchText('eventos.csv').then(parseCsv),
    fetchText('canales.csv').then(parseCsv),
    fetchText('demografia_evento.csv').then(parseCsv),
  ])

  return { report, metricas, ventas, detalle, stock, recomendaciones, catalogoProcesado, catalogoEnriquecido, eventos, canales, demografia }
}

export async function loadRetailDashboard() {
  if (!cache) {
    cache = loadRaw().then((raw) => buildRetailDashboard(raw))
  }
  return cache
}

export function buildRetailDashboard(raw) {
  const { report = {}, metricas = [], ventas = [], detalle = [], stock = [], recomendaciones = [], catalogoProcesado = [], catalogoEnriquecido = [], eventos = [], canales = [], demografia = [] } = raw

  const categories = buildCategoryMetrics(metricas)
  const categoriesWithCost = categories.filter((category) => category.hasCost)
  const categoriesWithoutCost = categories.filter((category) => !category.hasCost)
  const totalRevenue = sum(categories, (category) => category.revenue)
  const knownRevenue = sum(categoriesWithCost, (category) => category.revenue)
  const knownMargin = sum(categoriesWithCost, (category) => category.grossMargin)
  const knownInventory = sum(categoriesWithCost, (category) => category.inventoryCost)
  const knownCost = sum(categoriesWithCost, (category) => category.totalCost)
  const marginPct = knownRevenue > 0 ? (knownMargin / knownRevenue) * 100 : null
  const gmroi = knownInventory > 0 ? knownMargin / knownInventory : null
  const rotation = knownInventory > 0 ? knownCost / knownInventory : null
  const computedAlerts = categoriesWithCost.filter((category) => category.marginPct !== null && category.marginPct < MARGIN_THRESHOLD).length
  const reportAlerts = toNumber(report.alertas_control_gestion?.productos_con_margen_bajo_45_porc)
  const alertCount = reportAlerts ?? computedAlerts
  const alertCategories = categoriesWithCost
    .filter((category) => category.marginPct !== null && category.marginPct < MARGIN_THRESHOLD)
    .sort((a, b) => a.marginPct - b.marginPct)

  const productById = new Map(catalogoProcesado.map((product) => [String(product.product_id || '').trim(), {
    id: String(product.product_id || '').trim(),
    name: cleanProductName(product.nombre) || 'Producto sin nombre',
    category: product.categoria || 'Sin categoría',
    price: toNumber(product.precio_num),
    cost: toNumber(product.costo_unitario_sim),
    age: formatAgeRange(product.rango_etario_objetivo),
    marginPct: toNumber(product.margen_bruto_pct),
  }]))
  const stockById = new Map(stock.map((row) => [String(row.product_id || '').trim(), toNumber(row.stock_final)]))
  const salesById = new Map(ventas.map((sale) => [String(sale.venta_id), sale]))

  const recommendationById = new Map(recomendaciones.map((row) => [String(row.product_id || '').trim(), row]))
  const eventById = new Map(eventos.map((event) => [String(event.evento_id), event]))
  const channelById = new Map(canales.map((channel) => [String(channel.canal_id), channel]))
  const eventOptions = eventos
    .map((event) => {
      const id = String(event.evento_id || '').trim()
      const name = String(event.nombre_evento || '').trim()
      const channelId = String(event.canal_id || '').trim()
      return { id, name, channelId, channelName: channelById.get(channelId)?.nombre_canal || 'Sin canal' }
    })
    .filter((event) => event.id && event.name)

  const salesLines = detalle
    .map((line) => {
      const sale = salesById.get(String(line.venta_id))
      if (!sale) return null
      const product = productById.get(String(line.product_id || '').trim())
      const quantity = toNumber(line.cantidad)
      const unitPrice = toNumber(line.precio_unitario_venta)
      const discount = toNumber(line.descuento_unitario) ?? 0
      if (quantity === null || unitPrice === null) return null
      const event = eventById.get(String(sale.evento_id))
      return {
        saleId: String(line.venta_id),
        date: normalizeDate(sale.fecha),
        eventId: String(sale.evento_id),
        eventName: event?.nombre_evento || 'Sin evento',
        channelId: event?.canal_id || '',
        channelName: channelById.get(String(event?.canal_id))?.nombre_canal || 'Sin canal',
        productId: String(line.product_id || '').trim(),
        productName: product?.name || 'Producto sin nombre',
        category: product?.category || 'Sin categoría',
        age: product?.age || 'Sin dato',
        quantity,
        revenue: quantity * (unitPrice - discount),
        cost: product?.cost ?? null,
        price: product?.price ?? null,
      }
    })
    .filter(Boolean)

  const dayMap = new Map()
  salesLines.forEach((line) => {
    if (!dayMap.has(line.date)) {
      dayMap.set(line.date, { date: line.date, revenue: 0, units: 0, ticketIds: new Set() })
    }
    const day = dayMap.get(line.date)
    day.revenue += line.revenue
    day.units += line.quantity
    day.ticketIds.add(line.saleId)
  })

  const trend = [...dayMap.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({ date: day.date, label: formatTrendLabel(day.date), revenue: day.revenue, units: day.units, tickets: day.ticketIds.size }))
  const bestDay = trend.reduce((best, day) => (!best || day.revenue > best.revenue ? day : best), null)
  const totalTickets = new Set(salesLines.map((line) => line.saleId)).size
  const totalUnits = sum(salesLines, (line) => line.quantity)
  const averageTicket = totalTickets > 0 ? sum(salesLines, (line) => line.revenue) / totalTickets : null

  const salesByProduct = new Map()
  salesLines.forEach((line) => {
    if (!salesByProduct.has(line.productId)) salesByProduct.set(line.productId, { revenue: 0, units: 0 })
    const productStats = salesByProduct.get(line.productId)
    productStats.revenue += line.revenue
    productStats.units += line.quantity
  })

  const productList = [...productById.values()]
  const nameCounts = new Map()
  productList.forEach((product) => nameCounts.set(product.name, (nameCounts.get(product.name) ?? 0) + 1))
  const usedProductKeys = new Set()
  const productRows = productList.map((product) => {
    const stats = salesByProduct.get(product.id)
    const stockFinal = stockById.get(product.id) ?? null
    const margin = product.cost !== null && product.price !== null && product.price > 0 ? ((product.price - product.cost) / product.price) * 100 : null
    const action = String(recommendationById.get(product.id)?.accion_recomendada || '').trim()
    const status = product.cost === null
      ? 'Sin costo / No calculado'
      : margin !== null && margin < MARGIN_THRESHOLD
        ? 'Margen bajo (<45%)'
        : 'Saludable'
    const baseKey = nameCounts.get(product.name) > 1 ? `${product.name} · ${product.id}` : product.name
    let key = baseKey
    let suffix = 2
    while (usedProductKeys.has(key)) key = `${baseKey} #${suffix++}`
    usedProductKeys.add(key)
    return {
      ...product,
      key,
      label: key,
      stock: stockFinal,
      revenue: stats ? stats.revenue : null,
      units: stats ? stats.units : null,
      marginPct: margin,
      inventoryCost: product.cost !== null && stockFinal !== null ? product.cost * stockFinal : null,
      action,
      status,
    }
  })
  const publicProductRows = productRows.map((product) => {
    const compact = {
      key: product.key,
      label: product.label,
      name: product.name,
      status: product.status,
    }
    if (product.id) compact.id = product.id
    if (product.category) compact.category = product.category
    if (product.age) compact.age = product.age
    if (product.price !== null) compact.price = product.price
    if (product.cost !== null) compact.cost = product.cost
    if (product.stock !== null) compact.stock = product.stock
    if (product.revenue !== null) compact.revenue = product.revenue
    if (product.units !== null) compact.units = product.units
    if (product.marginPct !== null) compact.marginPct = product.marginPct
    if (product.inventoryCost !== null) compact.inventoryCost = product.inventoryCost
    if (product.action) compact.action = product.action
    return compact
  })

  const metricByCategory = new Map(categories.map((category) => [category.category, category]))
  const inventoryByCategory = new Map()
  publicProductRows.forEach((product) => {
    if (!inventoryByCategory.has(product.category)) {
      inventoryByCategory.set(product.category, { category: product.category, stock: 0, skus: 0, inventoryCost: null })
    }
    const inventory = inventoryByCategory.get(product.category)
    inventory.stock += product.stock ?? 0
    inventory.skus += 1
    if (product.inventoryCost != null) inventory.inventoryCost = (inventory.inventoryCost ?? 0) + product.inventoryCost
  })
  const inventoryCategories = [...inventoryByCategory.values()]
    .map((inventory, index) => {
      const metric = metricByCategory.get(inventory.category)
      const hasCost = inventory.inventoryCost !== null
      const hasMetrics = Boolean(metric)
      return {
        ...inventory,
        rotation: metric?.rotation ?? null,
        gmroi: metric?.hasCost ? metric.gmroi : null,
        marginPct: metric?.marginPct ?? null,
        hasCost,
        hasMetrics,
        color: CATEGORY_PALETTE[index % CATEGORY_PALETTE.length],
      }
    })
    .sort((a, b) => b.stock - a.stock)
  const inventoryWithCost = inventoryCategories.filter((category) => category.hasCost)
  const inventoryWithGmroi = inventoryCategories.filter((category) => category.hasCost && category.hasMetrics && category.gmroi !== null)
  const totalStock = sum(publicProductRows, (product) => product.stock)
  const totalInventoryCost = sum(inventoryWithCost, (category) => category.inventoryCost)

  const eventSales = new Map()
  const channelSales = new Map()
  const channelTrendMap = new Map()
  salesLines.forEach((line) => {
    if (!eventSales.has(line.eventId)) {
      eventSales.set(line.eventId, {
        id: line.eventId,
        name: line.eventName,
        channelId: line.channelId,
        channelName: line.channelName,
        revenue: 0,
        units: 0,
        ticketIds: new Set(),
      })
    }
    const event = eventSales.get(line.eventId)
    event.revenue += line.revenue
    event.units += line.quantity
    event.ticketIds.add(line.saleId)

    if (!channelSales.has(line.channelId)) {
      channelSales.set(line.channelId, { id: line.channelId, name: line.channelName, revenue: 0, units: 0, ticketIds: new Set() })
    }
    const channel = channelSales.get(line.channelId)
    channel.revenue += line.revenue
    channel.units += line.quantity
    channel.ticketIds.add(line.saleId)

    if (!channelTrendMap.has(line.date)) {
      channelTrendMap.set(line.date, { date: line.date, label: formatTrendLabel(line.date), total: 0 })
    }
    const point = channelTrendMap.get(line.date)
    point[line.channelId] = (point[line.channelId] ?? 0) + line.revenue
    point.total += line.revenue
  })

  const eventRows = [...eventSales.values()]
    .map((event) => ({ ...event, tickets: event.ticketIds.size }))
    .sort((a, b) => b.revenue - a.revenue)
  const eventSalesById = new Map(eventRows.map((event) => [event.id, event]))
  const eventChartRows = eventOptions
    .map((event) => eventSalesById.get(event.id) || { ...event, revenue: 0, units: 0, tickets: 0 })
    .sort((a, b) => b.revenue - a.revenue || a.name.localeCompare(b.name, 'es'))
  const channelRows = [...channelSales.values()]
    .map((channel) => ({ ...channel, tickets: channel.ticketIds.size }))
    .sort((a, b) => b.revenue - a.revenue)
  const channelSeries = channelRows.map((channel) => ({ id: channel.id, name: channel.name }))
  const channelTrend = [...channelTrendMap.values()].sort((a, b) => a.date.localeCompare(b.date))

  const demographics = demografia
    .map((row) => {
      const event = eventById.get(String(row.evento_id))
      const share = toNumber(row.porcentaje_afluencia)
      return {
        eventId: String(row.evento_id || ''),
        eventName: event?.nombre_evento || 'Sin evento',
        age: formatAgeRange(row.rango_etario_objetivo),
        rawAge: row.rango_etario_objetivo || 'Sin dato',
        sharePct: share === null ? null : share <= 1 ? share * 100 : share,
      }
    })
    .filter((row) => row.sharePct !== null)

  const demographicsByAge = [...demographics.reduce((map, row) => {
    if (!map.has(row.age)) map.set(row.age, { age: row.age, sharePct: 0, records: 0 })
    const entry = map.get(row.age)
    entry.sharePct += row.sharePct
    entry.records += 1
    return map
  }, new Map()).values()]
    .map((entry) => ({ ...entry, sharePct: entry.sharePct / entry.records }))
    .sort((a, b) => b.sharePct - a.sharePct)

  const demographicsByEvent = [...demographics.reduce((map, row) => {
    if (!map.has(row.eventId)) map.set(row.eventId, { eventId: row.eventId, eventName: row.eventName, sharePct: 0, records: 0, mainAge: row.age })
    const entry = map.get(row.eventId)
    if (row.sharePct > entry.sharePct) {
      entry.sharePct = row.sharePct
      entry.mainAge = row.age
    }
    entry.records += 1
    return map
  }, new Map()).values()]
    .sort((a, b) => b.sharePct - a.sharePct)

  const maxDemographic = demographics.reduce((best, row) => (!best || row.sharePct > best.sharePct ? row : best), null)
  const demographicsKpis = {
    records: demographics.length,
    eventsWithData: demographicsByEvent.length,
    totalEvents: eventos.length,
    ageBands: demographicsByAge.length,
    maxShare: maxDemographic?.sharePct ?? null,
    maxShareEvent: maxDemographic?.eventName ?? null,
    maxShareAge: maxDemographic?.age ?? null,
    coveragePct: eventos.length > 0 ? (demographicsByEvent.length / eventos.length) * 100 : null,
    geoAvailable: false,
  }

  const productsUnderThreshold = publicProductRows.filter((product) => product.marginPct != null && product.marginPct < MARGIN_THRESHOLD)
  const productsHealthy = publicProductRows.filter((product) => product.marginPct != null && product.marginPct >= MARGIN_THRESHOLD)
  const productsWithoutCost = publicProductRows.filter((product) => product.cost == null)
  const topProducts = [...publicProductRows].sort((a, b) => (b.revenue ?? -Infinity) - (a.revenue ?? -Infinity)).slice(0, 5)

  const recommendationRows = recomendaciones.map((row) => {
    const product = productById.get(String(row.product_id || '').trim())
    const cost = product?.cost ?? null
    const price = product?.price ?? null
    const margin = cost !== null && price !== null && price > 0 ? ((price - cost) / price) * 100 : null
    const action = String(row.accion_recomendada || '').trim()
    const status = cost === null
      ? 'Sin costo / No calculado'
      : margin !== null && margin < MARGIN_THRESHOLD
        ? 'Margen bajo (<45%)'
        : action.startsWith('BLOQUEADO')
          ? 'Bloqueado'
          : 'OK'
    return {
      id: String(row.product_id || '').trim(),
      name: product?.name || 'Producto sin nombre',
      category: product?.category || 'Sin categoría',
      cost,
      price,
      stock: stockById.get(String(row.product_id || '').trim()) ?? null,
      margin,
      action: action || 'Sin acción',
      status,
      lookup: Boolean(product),
    }
  })

  const noCostProducts = publicProductRows.filter((product) => product.cost == null)
  const quarantineProducts = catalogoEnriquecido
    .filter((product) => !String(product.product_id || '').trim())
    .map((product) => ({ name: product.nombre || 'Producto sin nombre', category: product.categoria || 'Sin categoría' }))

  return {
    source: {
      code: 'backend/data/processed',
      files: ['reporte_control_gestion.json', 'metricas_categoria.csv', 'ventas.csv', 'detalle_ventas.csv', 'stock_final.csv', 'recomendaciones_productos.csv', 'catalogo_procesado.csv', 'catalogo_enriquecido.csv'],
    },
    kpis: {
      totalRevenue,
      marginPct,
      gmroi,
      rotation,
      alertCount,
      knownCategories: categoriesWithCost.length,
      excludedCategories: categoriesWithoutCost.length,
    },
    quality: {
      activeProducts: toNumber(report.diagnostico_calidad?.productos_activos_catalogo) ?? 0,
      quarantineProducts: toNumber(report.diagnostico_calidad?.productos_cuarentenados_sin_id) ?? quarantineProducts.length,
      noCostProducts: toNumber(report.diagnostico_calidad?.productos_bloqueados_sin_costo) ?? noCostProducts.length,
    },
    categories,
    categoriesWithCost,
    categoriesWithoutCost,
    alertCategories,
    alertCount,
    noCostProducts,
    quarantineProducts,
    recommendations: recommendationRows,
    trend,
    bestDay,
    salesLines,
    productRows: publicProductRows,
    catalogProducts: publicProductRows,
    topProducts,
    productsUnderThreshold,
    productsHealthy,
    productsWithoutCost,
    inventory: {
      totalStock,
      totalInventoryCost,
      skusWithStock: publicProductRows.filter((product) => (product.stock ?? 0) > 0).length,
      categories: inventoryCategories,
      categoriesWithCost: inventoryWithCost,
      gmroiCategories: inventoryWithGmroi,
      categoriesWithoutCost: inventoryCategories.filter((category) => !category.hasCost),
      categoriesWithoutMetrics: inventoryCategories.filter((category) => !category.hasMetrics),
    },
    events: {
      all: eventOptions,
      rows: eventRows,
      chartRows: eventChartRows,
      count: eventRows.length,
      totalEvents: eventOptions.length,
      totalTickets,
      totalUnits,
      averageTicket,
      peak: bestDay,
      channels: channelRows,
      channelSeries,
      channelTrend,
    },
    demographics: {
      rows: demographics,
      byAge: demographicsByAge,
      byEvent: demographicsByEvent,
      kpis: demographicsKpis,
    },
    products: {
      rows: publicProductRows,
      top: topProducts,
      underThreshold: productsUnderThreshold,
      healthy: productsHealthy,
      withoutCost: productsWithoutCost,
      ...buildProductHighlights(publicProductRows),
    },
  }
}
