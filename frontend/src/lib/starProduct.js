const STAR_PRODUCTS = {
  '0-2 años': { nombre: 'Sonajero Plim Plim', edad: '0-2 años', categoria: 'Estimulación', canal: 'Retail', evento: 'Feria', pais: 'Argentina', unidades: 940, ventas: 11800, margen: 46 },
  '3-5 años': { nombre: 'Mochila Plim Plim', edad: '3-5 años', categoria: 'Accesorios', canal: 'Retail', evento: 'Feria', pais: 'Argentina', unidades: 1280, ventas: 24900, margen: 42 },
  '6-8 años': { nombre: 'Set de Arte Plim Plim', edad: '6-8 años', categoria: 'Juegos', canal: 'Retail', evento: 'Teatro', pais: 'Argentina', unidades: 1105, ventas: 28600, margen: 38 },
  '9-12 años': { nombre: 'Juego de Mesa Plim Plim', edad: '9-12 años', categoria: 'Juegos', canal: 'Retail', evento: 'Feria', pais: 'Argentina', unidades: 860, ventas: 31200, margen: 35 },
  '+13 años': { nombre: 'Gorra Plim Plim', edad: '+13 años', categoria: 'Accesorios', canal: 'Retail', evento: 'Feria', pais: 'Argentina', unidades: 740, ventas: 18300, margen: 48 },
}

const OVERALL_STAR = STAR_PRODUCTS['3-5 años']

function matchesFilter(value, filterValue) {
  return !filterValue || filterValue === 'all' || value === filterValue
}

export function getStarProduct(filters = {}) {
  const product = filters.edad && filters.edad !== 'all' ? STAR_PRODUCTS[filters.edad] : OVERALL_STAR
  if (!product) return null
  if (!matchesFilter(product.nombre, filters.producto)) return null
  if (!matchesFilter(product.categoria, filters.categoria)) return null
  if (!matchesFilter(product.canal, filters.canal)) return null
  if (!matchesFilter(product.evento, filters.evento)) return null
  if (!matchesFilter(product.pais, filters.pais)) return null
  return product
}
