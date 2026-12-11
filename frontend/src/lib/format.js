import { CURRENCY_CODE } from '../config/dataMapping'

const currency = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: CURRENCY_CODE,
  maximumFractionDigits: 0,
})

const compactCurrency = new Intl.NumberFormat('es-AR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const integer = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })

export function formatCurrency(value) {
  return currency.format(Number(value) || 0)
}

export function formatCompactCurrency(value) {
  return `$ ${compactCurrency.format(Number(value) || 0)}`
}

export function formatNumber(value) {
  return integer.format(Number(value) || 0)
}

export function formatDecimal(value) {
  return decimal.format(Number(value) || 0)
}

export function formatPercent(value) {
  return `${decimal.format(Number(value) || 0)}%`
}

export function formatDateTime(value) {
  if (!value) return 'Sin actualizar'
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value))
}

export function formatShortDate(value) {
  if (!value) return ''
  const date = new Date(`${value}T12:00:00`)
  return new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short' }).format(date)
}
