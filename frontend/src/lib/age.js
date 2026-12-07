export const AGE_BANDS = [
  { key: '0-2', label: '0-2 años', minMonths: 0, maxMonths: 35 },
  { key: '3-5', label: '3-5 años', minMonths: 36, maxMonths: 71 },
  { key: '6-8', label: '6-8 años', minMonths: 72, maxMonths: 107 },
  { key: '9-12', label: '9-12 años', minMonths: 108, maxMonths: 155 },
  { key: '13+', label: '+13 años', minMonths: 156, maxMonths: Number.POSITIVE_INFINITY },
]

export const AGE_BAND_LABELS = AGE_BANDS.map((band) => band.label)

export function ageBandForMonths(months) {
  const value = Number(months)
  if (!Number.isFinite(value) || value < 0) return 'Sin dato'
  return AGE_BANDS.find((band) => value >= band.minMonths && value <= band.maxMonths)?.label || 'Sin dato'
}

export function formatAgeRange(value) {
  if (value === null || value === undefined || value === '') return 'Sin dato'
  const text = String(value).trim()
  if (/años?/i.test(text)) return text

  const range = text.match(/^(\d+)\s*-\s*(\d+)\s*m$/i)
  if (range) return ageBandForMonths((Number(range[1]) + Number(range[2])) / 2)

  const months = text.match(/^(\d+)\s*(m|mes|meses)$/i)
  if (months) return `${Math.round(Number(months[1]) / 12)} años`

  return text
}
