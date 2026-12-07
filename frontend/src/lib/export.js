function escapeCsv(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function exportDashboard(filters, sections) {
  const rows = [
    ['tipo', 'clave', 'valor'],
    ['fecha_exportacion', 'timestamp', new Date().toISOString()],
    ...Object.entries(filters).map(([key, value]) => ['filtro', key, value]),
    ...sections.flatMap((section) => [
      ['seccion', section.id, section.title],
      ['estado', section.id, 'Sin datos suficientes'],
      ...section.charts.map((chart) => ['slot_plotly', chart.id, chart.title]),
    ]),
  ]
  const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(',')).join('\n')}`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `plim-plim-export-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
