import { AGE_BAND_LABELS } from './age'
import { formatShortDate } from './format'
import { buildProductHighlights, CATEGORY_PALETTE, MARGIN_THRESHOLD } from './retailDashboard'

function sum(items, getter) {
  return items.reduce((total, item) => total + (getter(item) ?? 0), 0)
}

function activeValue(value) {
  return value && value !== 'all' ? value : null
}

function uniqueBy(items, getKey) {
  const seen = new Set()
  return items.filter((item) => {
    const key = getKey(item)
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function buildEvents(baseEvents, salesLines, bestDay) {
  const eventOptions = baseEvents?.all || baseEvents?.chartRows || []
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
      channelTrendMap.set(line.date, { date: line.date, label: formatShortDate(line.date), total: 0 })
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
  const totalTickets = new Set(salesLines.map((line) => line.saleId)).size
  const totalRevenue = sum(salesLines, (line) => line.revenue)
  const totalUnits = sum(salesLines, (line) => line.quantity)

  return {
    all: eventOptions,
    rows: eventRows,
    chartRows: eventChartRows,
    count: eventRows.length,
    totalEvents: eventOptions.length,
    totalTickets,
    totalUnits,
    averageTicket: totalTickets > 0 ? totalRevenue / totalTickets : null,
    peak: bestDay,
    channels: channelRows,
    channelSeries: channelRows.map((channel) => ({ id: channel.id, name: channel.name })),
    channelTrend: [...channelTrendMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
  }
}

function buildInventory(productRows, categories) {
  const metricByCategory = new Map(categories.map((category) => [category.category, category]))
  const inventoryByCategory = new Map()

  productRows.forEach((product) => {
    const categoryName = product.category || 'Sin categoría'
    if (!inventoryByCategory.has(categoryName)) {
      inventoryByCategory.set(categoryName, { category: categoryName, stock: 0, skus: 0, inventoryCost: null })
    }
    const inventory = inventoryByCategory.get(categoryName)
    inventory.stock += product.stock ?? 0
    inventory.skus += 1
    if (product.inventoryCost !== null && product.inventoryCost !== undefined) {
      inventory.inventoryCost = (inventory.inventoryCost ?? 0) + product.inventoryCost
    }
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

  return {
    totalStock: sum(productRows, (product) => product.stock),
    totalInventoryCost: sum(inventoryWithCost, (category) => category.inventoryCost),
    skusWithStock: productRows.filter((product) => (product.stock ?? 0) > 0).length,
    categories: inventoryCategories,
    categoriesWithCost: inventoryWithCost,
    gmroiCategories: inventoryWithGmroi,
    categoriesWithoutCost: inventoryCategories.filter((category) => !category.hasCost),
    categoriesWithoutMetrics: inventoryCategories.filter((category) => !category.hasMetrics),
  }
}

function buildDemographics(baseDemographics, salesLines, active, eventTotal) {
  const allowedEventIds = new Set(salesLines.map((line) => line.eventId).filter(Boolean))
  const rows = (baseDemographics?.rows || []).filter((row) => {
    if (!allowedEventIds.has(row.eventId)) return false
    if (active.edad && row.age !== active.edad) return false
    return true
  })

  const byAge = [...rows.reduce((map, row) => {
    if (!map.has(row.age)) map.set(row.age, { age: row.age, sharePct: 0, records: 0 })
    const entry = map.get(row.age)
    entry.sharePct += row.sharePct
    entry.records += 1
    return map
  }, new Map()).values()]
    .map((entry) => ({ ...entry, sharePct: entry.sharePct / entry.records }))
    .sort((a, b) => b.sharePct - a.sharePct)

  const byEvent = [...rows.reduce((map, row) => {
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

  const max = rows.reduce((best, row) => (!best || row.sharePct > best.sharePct ? row : best), null)
  const totalEvents = active.evento ? 1 : (baseDemographics?.kpis?.totalEvents ?? eventTotal ?? 0)

  return {
    rows,
    byAge,
    byEvent,
    kpis: {
      records: rows.length,
      eventsWithData: byEvent.length,
      totalEvents,
      ageBands: byAge.length,
      maxShare: max?.sharePct ?? null,
      maxShareEvent: max?.eventName ?? null,
      maxShareAge: max?.age ?? null,
      coveragePct: totalEvents > 0 ? (byEvent.length / totalEvents) * 100 : null,
      geoAvailable: false,
    },
  }
}

function filterRecommendations(recommendations, productRows) {
  const allowedIds = new Set(productRows.map((product) => product.id).filter(Boolean))
  return (recommendations || []).filter((recommendation) => allowedIds.has(recommendation.id))
}

export function getFilterOptions(data) {
  const disabledCountry = { options: [], disabled: true, emptyLabel: 'Sin datos de país/región' }
  if (!data) {
    return {
      fecha: { options: [] },
      edad: { options: [] },
      pais: disabledCountry,
      evento: { options: [] },
      canal: { options: [] },
      categoria: { options: [] },
      producto: { options: [] },
    }
  }

  const lines = data.salesLines || []
  const dates = [...new Set(lines.map((line) => line.date))].sort()
  const ageSet = new Set(lines.map((line) => line.age))
  const ages = [
    ...AGE_BAND_LABELS.filter((age) => ageSet.has(age)),
    ...[...ageSet].filter((age) => !AGE_BAND_LABELS.includes(age)),
  ]
  const events = uniqueBy(data.events?.all || data.events?.rows || [], (event) => event.id)
  const channels = uniqueBy(data.events?.channels || [], (channel) => channel.id)
  const categories = uniqueBy(data.categories || [], (category) => category.category)
  const productSource = data.products?.rows?.length ? data.products.rows : data.catalogProducts || []
  const products = productSource
    .filter((product) => product.key && (product.label || product.name))
    .sort((a, b) => (a.label || a.name).localeCompare(b.label || b.name, 'es'))

  return {
    fecha: { options: dates.map((date) => ({ value: date, label: formatShortDate(date) })) },
    edad: { options: ages },
    pais: disabledCountry,
    evento: { options: events.map((event) => ({ value: event.id, label: event.name })) },
    canal: { options: channels.map((channel) => ({ value: channel.id, label: channel.name })) },
    categoria: { options: categories.map((category) => category.category) },
    producto: { options: products.map((product) => ({ value: product.key, label: product.label || product.name })) },
  }
}

export function filterDashboard(data, filters) {
  if (!data) return data

  const active = {
    fecha: activeValue(filters.fecha),
    edad: activeValue(filters.edad),
    evento: activeValue(filters.evento),
    canal: activeValue(filters.canal),
    categoria: activeValue(filters.categoria),
    producto: activeValue(filters.producto),
  }
  const hasSalesFilter = Boolean(active.fecha || active.evento || active.canal)
  const hasProductFilter = Boolean(active.edad || active.categoria || active.producto)

  if (!hasSalesFilter && !hasProductFilter) return data

  const productSource = data.products?.rows?.length ? data.products.rows : data.catalogProducts || []
  const selectedProduct = active.producto ? productSource.find((product) => product.key === active.producto) : null

  const salesLines = (data.salesLines || []).filter((line) => {
    if (active.fecha && line.date !== active.fecha) return false
    if (active.edad && line.age !== active.edad) return false
    if (active.evento && line.eventId !== active.evento) return false
    if (active.canal && line.channelId !== active.canal) return false
    if (active.categoria && line.category !== active.categoria) return false
    if (selectedProduct && (!selectedProduct.id || line.productId !== selectedProduct.id)) return false
    return true
  })

  const baseCategories = new Map((data.categories || []).map((category) => [category.category, category]))
  const categoryMap = new Map()
  const productStats = new Map()
  const dayMap = new Map()

  salesLines.forEach((line) => {
    if (!categoryMap.has(line.category)) {
      categoryMap.set(line.category, { revenue: 0, units: 0, knownRevenue: 0, knownMargin: 0, knownCost: 0 })
    }
    const category = categoryMap.get(line.category)
    category.revenue += line.revenue
    category.units += line.quantity
    if (line.cost !== null) {
      category.knownRevenue += line.revenue
      category.knownMargin += line.revenue - line.quantity * line.cost
      category.knownCost += line.quantity * line.cost
    }

    if (!productStats.has(line.productId)) productStats.set(line.productId, { revenue: 0, units: 0 })
    const product = productStats.get(line.productId)
    product.revenue += line.revenue
    product.units += line.quantity

    if (!dayMap.has(line.date)) dayMap.set(line.date, { date: line.date, label: formatShortDate(line.date), revenue: 0, units: 0, ticketIds: new Set() })
    const day = dayMap.get(line.date)
    day.revenue += line.revenue
    day.units += line.quantity
    day.ticketIds.add(line.saleId)
  })

  const categories = [...categoryMap.entries()]
    .map(([name, category], index) => {
      const base = baseCategories.get(name)
      const hasCost = category.knownRevenue > 0
      const inventoryCost = base?.inventoryCost ?? null
      return {
        ...base,
        category: name,
        revenue: category.revenue,
        units: category.units,
        knownRevenue: category.knownRevenue,
        grossMargin: hasCost ? category.knownMargin : null,
        totalCost: hasCost ? category.knownCost : null,
        marginPct: hasCost ? (category.knownMargin / category.knownRevenue) * 100 : null,
        gmroi: hasCost && inventoryCost > 0 ? category.knownMargin / inventoryCost : null,
        rotation: hasCost && inventoryCost > 0 ? category.knownCost / inventoryCost : null,
        hasCost,
        color: base?.color || CATEGORY_PALETTE[index % CATEGORY_PALETTE.length],
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  const categoriesWithCost = categories.filter((category) => category.hasCost)
  const categoriesWithoutCost = categories.filter((category) => !category.hasCost)
  const alertCategories = categoriesWithCost
    .filter((category) => category.marginPct !== null && category.marginPct < MARGIN_THRESHOLD)
    .sort((a, b) => a.marginPct - b.marginPct)
  const knownRevenue = sum(categoriesWithCost, (category) => category.knownRevenue)
  const knownMargin = sum(categoriesWithCost, (category) => category.knownMargin)
  const knownCost = sum(categoriesWithCost, (category) => category.knownCost)
  const knownInventory = sum(categoriesWithCost, (category) => (category.inventoryCost ?? null) !== null ? category.inventoryCost : 0)
  const totalRevenue = sum(categories, (category) => category.revenue)
  const totalUnits = sum(categories, (category) => category.units)
  const ticketCount = new Set(salesLines.map((line) => line.saleId)).size

  const trend = [...dayMap.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({ date: day.date, label: day.label, revenue: day.revenue, units: day.units, tickets: day.ticketIds.size }))
  const bestDay = trend.reduce((best, day) => (!best || day.revenue > best.revenue ? day : best), null)

  const productRowsSource = selectedProduct ? [selectedProduct] : productSource

  const productRows = productRowsSource
    .filter((product) => {
      if (active.edad && product.age !== active.edad) return false
      if (active.categoria && product.category !== active.categoria) return false
      if (active.producto && product.key !== active.producto) return false
      if (hasSalesFilter && (productStats.get(product.id)?.units ?? 0) === 0) return false
      return true
    })
    .map((product) => {
      const stats = productStats.get(product.id)
      const base = { ...product }
      delete base.revenue
      delete base.units
      return {
        ...base,
        ...(stats ? { revenue: stats.revenue, units: stats.units } : {}),
      }
    })
    .sort((a, b) => (b.revenue ?? -Infinity) - (a.revenue ?? -Infinity) || (a.label || a.name).localeCompare(b.label || b.name, 'es'))

  const productsUnderThreshold = productRows.filter((product) => product.marginPct != null && product.marginPct < MARGIN_THRESHOLD)
  const productsHealthy = productRows.filter((product) => product.marginPct != null && product.marginPct >= MARGIN_THRESHOLD)
  const productsWithoutCost = productRows.filter((product) => product.cost == null)
  const recommendations = filterRecommendations(data.recommendations, productRows)
  const quality = {
    ...data.quality,
    activeProducts: productRows.length,
    noCostProducts: productsWithoutCost.length,
    quarantineProducts: data.quality?.quarantineProducts ?? data.quarantineProducts?.length ?? 0,
  }

  return {
    ...data,
    salesLines,
    trend,
    bestDay,
    categories,
    categoriesWithCost,
    categoriesWithoutCost,
    alertCategories,
    alertCount: productsUnderThreshold.length,
    productRows,
    topProducts: productRows.slice(0, 5),
    productsUnderThreshold,
    productsHealthy,
    productsWithoutCost,
    noCostProducts: productsWithoutCost,
    recommendations,
    quality,
    products: {
      ...data.products,
      rows: productRows,
      top: productRows.slice(0, 5),
      underThreshold: productsUnderThreshold,
      healthy: productsHealthy,
      withoutCost: productsWithoutCost,
      ...buildProductHighlights(productRows),
    },
    events: buildEvents(data.events, salesLines, bestDay),
    inventory: buildInventory(productRows, categories),
    demographics: buildDemographics(data.demographics, salesLines, active, data.events?.totalEvents),
    kpis: {
      ...data.kpis,
      totalRevenue,
      marginPct: knownRevenue > 0 ? (knownMargin / knownRevenue) * 100 : null,
      gmroi: knownInventory > 0 ? knownMargin / knownInventory : null,
      rotation: knownInventory > 0 ? knownCost / knownInventory : null,
      alertCount: productsUnderThreshold.length,
      knownCategories: categoriesWithCost.length,
      excludedCategories: categoriesWithoutCost.length,
      totalUnits,
      ticketCount,
      averageTicket: ticketCount > 0 ? totalRevenue / ticketCount : null,
    },
  }
}
