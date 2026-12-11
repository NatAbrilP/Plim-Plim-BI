export const PROCESSED_DATA_DIR = 'data/processed'
export const SYNC_SOURCE = '../backend/data/processed'
export const SYNC_TARGET = 'public/data/processed'

export const MARGIN_THRESHOLD = 45
export const CURRENCY_CODE = 'ARS'
export const DATE_FORMAT = 'YYYY-MM-DD'
export const AGE_FORMAT = 'months'
export const PERCENT_SCALE_THRESHOLD = 1

export const DATA_FILES = {
  report: 'reporte_control_gestion.json',
  categories: 'metricas_categoria.csv',
  sales: 'ventas.csv',
  saleLines: 'detalle_ventas.csv',
  stock: 'stock_final.csv',
  recommendations: 'recomendaciones_productos.csv',
  catalog: 'catalogo_procesado.csv',
  enrichedCatalog: 'catalogo_enriquecido.csv',
  events: 'eventos.csv',
  channels: 'canales.csv',
  demographics: 'demografia_evento.csv',
}

export const DATA_MAPPING = {
  currency: {
    code: CURRENCY_CODE,
    note: 'Todos los importes se formatean en ARS. Si la base usa otra moneda, cambiar CURRENCY_CODE.',
  },
  dates: {
    format: DATE_FORMAT,
    note: 'ventas.csv -> fecha. Se espera YYYY-MM-DD.',
  },
  ages: {
    format: AGE_FORMAT,
    note: 'rango_etario_objetivo se declara en meses (ej. 12-35m) y se convierte a bandas de años.',
  },
  demographics: {
    percentageField: 'porcentaje_afluencia',
    scaleThreshold: PERCENT_SCALE_THRESHOLD,
    note: 'Valores <= 1 se interpretan como proporción y se multiplican por 100; valores > 1 ya vienen en porcentaje.',
  },
  margin: {
    threshold: MARGIN_THRESHOLD,
    note: 'Umbral fijo de margen bruto para alertas y estados.',
  },
  sync: {
    source: SYNC_SOURCE,
    target: SYNC_TARGET,
    command: 'npm run sync:data',
    note: 'Copia backend/data/processed/ hacia frontend/public/data/processed/.',
  },
  report: {
    file: DATA_FILES.report,
    fields: {
      activeProducts: 'diagnostico_calidad.productos_activos_catalogo',
      quarantineProducts: 'diagnostico_calidad.productos_cuarentenados_sin_id',
      noCostProducts: 'diagnostico_calidad.productos_bloqueados_sin_costo',
      lowMarginProducts: 'alertas_control_gestion.productos_con_margen_bajo_45_porc',
    },
    fallback: {
      activeProducts: 'publicProductRows.length',
      quarantineProducts: 'catalogo_enriquecido sin product_id',
      noCostProducts: 'productos sin costo_unitario_sim',
      lowMarginProducts: 'categorías calculadas bajo el umbral',
    },
    note: 'Si falta reporte_control_gestion.json se usan los fallbacks calculados, sin imputar métricas.',
  },
  files: {
    [DATA_FILES.report]: {
      type: 'json',
      keys: ['diagnostico_calidad', 'alertas_control_gestion', 'desempeño_categorias', 'estacionalidad_trimestral'],
    },
    [DATA_FILES.categories]: {
      type: 'csv',
      keys: ['categoria', 'ingresos_netos', 'costos_totales', 'unidades_vendidas', 'margen_bruto_categoria', 'costo_promedio_inventario', 'gmroi'],
    },
    [DATA_FILES.sales]: {
      type: 'csv',
      keys: ['venta_id', 'evento_id', 'fecha'],
    },
    [DATA_FILES.saleLines]: {
      type: 'csv',
      keys: ['venta_id', 'product_id', 'cantidad', 'precio_unitario_venta', 'descuento_unitario'],
    },
    [DATA_FILES.stock]: {
      type: 'csv',
      keys: ['product_id', 'stock_final'],
    },
    [DATA_FILES.recommendations]: {
      type: 'csv',
      keys: ['product_id', 'accion_recomendada'],
      note: 'Se interpretan prefijos BLOQUEADO, REBASTECER, PROMOCIÓN y REVISAR MARGEN.',
    },
    [DATA_FILES.catalog]: {
      type: 'csv',
      keys: ['product_id', 'nombre', 'precio_num', 'costo_unitario_sim', 'rango_etario_objetivo', 'categoria'],
    },
    [DATA_FILES.enrichedCatalog]: {
      type: 'csv',
      keys: ['product_id', 'nombre', 'categoria'],
    },
    [DATA_FILES.events]: {
      type: 'csv',
      keys: ['evento_id', 'nombre_evento', 'canal_id'],
    },
    [DATA_FILES.channels]: {
      type: 'csv',
      keys: ['canal_id', 'nombre_canal'],
    },
    [DATA_FILES.demographics]: {
      type: 'csv',
      keys: ['evento_id', 'rango_etario_objetivo', 'porcentaje_afluencia'],
    },
  },
}
