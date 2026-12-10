const ratioFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 })

export function formatNullable(value, formatter, fallback = 'Sin dato') {
  return value === null || value === undefined || Number.isNaN(value) ? fallback : formatter(value)
}

export function formatRatio(value) {
  return `${ratioFormatter.format(Number(value) || 0)}x`
}

export function cleanProductName(value) {
  return String(value || '').replace(/\s+/g, ' ').trim()
}
