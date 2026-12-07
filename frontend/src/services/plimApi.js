const API_URL = (import.meta.env?.VITE_PLIM_API_URL || '').replace(/\/$/, '')
const LOCAL_BASE = '/data'

export const DATASET_KEYS = [
  'eventos',
  'kpis_evento',
  'catalogo_enriquecido',
  'ventas',
  'detalle_ventas',
  'stock_final',
  'demografia_evento',
  'canales',
  'metas',
  'movimientos_inventario',
  'recomendaciones_productos',
  'ubicaciones',
]

const numericFields = {
  eventos: [],
  kpis_evento: ['fact_bruta_ars', 'descuentos_ars', 'fact_neta_ars', 'costos_ars', 'unidades_vendidas', 'tickets_emitidos', 'meta_facturacion_ars', 'meta_unidades', 'cumplimiento_facturacion_pct', 'ticket_promedio_ars', 'margen_bruto_pct'],
  catalogo_enriquecido: ['product_id', 'pagina', 'precio_num', 'costo_unitario_sim', 'stock_minimo_sim'],
  ventas: [],
  detalle_ventas: ['product_id', 'cantidad', 'precio_unitario_venta', 'descuento_unitario'],
  stock_final: ['product_id', 'stock_final'],
  demografia_evento: ['porcentaje_afluencia'],
  canales: ['comision_porcentaje'],
  metas: ['meta_facturacion_ars', 'meta_unidades'],
  movimientos_inventario: ['product_id', 'cantidad'],
  recomendaciones_productos: ['product_id', 'pagina', 'precio_num', 'costo_unitario_sim', 'stock_minimo_sim', 'stock_final'],
  ubicaciones: [],
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(String(value).trim().replace(/\s/g, ''))
  return Number.isFinite(parsed) ? parsed : null
}

function toBoolean(value) {
  if (typeof value === 'boolean') return value
  return /^(true|1|si|sí)$/i.test(String(value).trim())
}

function normalizeRows(key, rows) {
  const numbers = new Set(numericFields[key] || [])
  return rows.map((row) => {
    const next = {}
    Object.entries(row).forEach(([field, value]) => {
      next[field] = value === '' ? null : value
    })
    numbers.forEach((field) => {
      if (field in next) next[field] = toNumber(next[field])
    })
    if ('es_dato_simulado' in next) next.es_dato_simulado = toBoolean(next.es_dato_simulado)
    return next
  })
}

async function fetchLocal(key, stamp) {
  const response = await fetch(`${LOCAL_BASE}/${key}.json?ts=${stamp}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const rows = await response.json()
  if (!Array.isArray(rows)) throw new Error('Formato JSON inválido')
  return rows
}

async function fetchFromApi(stamp) {
  const response = await fetch(`${API_URL}/dashboard?ts=${stamp}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const body = await response.json()
  const datasets = body.datasets || body.data || body
  if (!datasets || typeof datasets !== 'object' || Array.isArray(datasets)) throw new Error('Formato de API inválido')
  return datasets
}

export async function loadDatasets() {
  const stamp = Date.now()
  const sources = {}
  const errors = {}
  let raw = {}

  if (API_URL) {
    try {
      raw = await fetchFromApi(stamp)
      sources.api = 'api'
    } catch (error) {
      errors.api = `API no disponible (${error.message}). Se usó la base local.`
    }
  }

  const missing = DATASET_KEYS.filter((key) => !Array.isArray(raw[key]))
  if (!API_URL || missing.length) {
    const loaded = await Promise.all(
      missing.map(async (key) => {
        try {
          const rows = await fetchLocal(key, stamp)
          sources[key] = 'json'
          return [key, rows]
        } catch (error) {
          sources[key] = 'error'
          errors[key] = `Sin datos (${error.message})`
          return [key, []]
        }
      }),
    )
    raw = { ...raw, ...Object.fromEntries(loaded) }
  }

  const datasets = Object.fromEntries(
    DATASET_KEYS.map((key) => [key, normalizeRows(key, Array.isArray(raw[key]) ? raw[key] : [])]),
  )
  const tableCount = DATASET_KEYS.filter((key) => datasets[key].length > 0).length

  return {
    datasets,
    sources,
    errors,
    fetchedAt: new Date().toISOString(),
    tableCount,
    usingApi: Boolean(sources.api),
    apiUrl: API_URL || null,
  }
}
