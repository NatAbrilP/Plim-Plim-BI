function sum(rows, key) {
  return rows.reduce((total, row) => total + (row[key] ?? 0), 0)
}

function variation(before, after) {
  if (before === null || before === undefined || before <= 0) return null
  if (after === null || after === undefined) return null
  return ((after - before) / before) * 100
}

function averageTicket(rows) {
  const revenue = sum(rows, 'revenue')
  const tickets = sum(rows, 'tickets')
  return tickets > 0 ? revenue / tickets : null
}

export function buildKpiMetrics(data) {
  const trend = data?.trend ?? []
  const split = Math.floor(trend.length / 2)
  const firstHalf = trend.slice(0, split)
  const secondHalf = trend.slice(split)
  const hasComparison = firstHalf.length > 0 && secondHalf.length > 0

  const revenue = data?.kpis?.totalRevenue ?? sum(trend, 'revenue')
  const units = data?.events?.totalUnits ?? data?.kpis?.totalUnits ?? sum(trend, 'units')
  const ticket = data?.events?.averageTicket ?? data?.kpis?.averageTicket ?? averageTicket(trend)

  const products = data?.products?.rows ?? []
  const totalSkus = products.length
  const quiebres = products.filter((product) => product.stock === 0).length
  const quiebreShare = totalSkus > 0 ? (quiebres / totalSkus) * 100 : null

  return {
    revenue: {
      value: revenue,
      variation: hasComparison ? variation(sum(firstHalf, 'revenue'), sum(secondHalf, 'revenue')) : null,
      series: trend.map((point) => ({ label: point.label, value: point.revenue })),
    },
    ticket: {
      value: ticket,
      variation: hasComparison ? variation(averageTicket(firstHalf), averageTicket(secondHalf)) : null,
      series: trend.map((point) => ({
        label: point.label,
        value: point.tickets > 0 ? point.revenue / point.tickets : null,
      })),
    },
    units: {
      value: units,
      variation: hasComparison ? variation(sum(firstHalf, 'units'), sum(secondHalf, 'units')) : null,
      series: trend.map((point) => ({ label: point.label, value: point.units })),
    },
    stock: {
      value: quiebres,
      totalSkus,
      share: quiebreShare,
      series: [],
    },
    hasComparison,
  }
}
