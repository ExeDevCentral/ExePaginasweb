import { UNIFIED_PRICING, type ServiceRateCard } from './pricing-catalog'

export type QuoteCurrency = 'ARS' | 'USD'

const PROJECT_SERVICES: Record<string, ServiceRateCard['id']> = {
  landing: 'landing-express',
  institucional: 'landing-express',
  ecommerce: 'tienda-turnos',
  reservas: 'tienda-turnos',
  webapp: 'saas-medida',
  crm: 'saas-medida',
  'linux-pos': 'linux-pos',
  'edge-server': 'linux-lan-server',
}

// Valores orientativos de adicionales en ARS, compartidos por ambos cotizadores.
const ADDONS_ARS: Record<string, number> = {
  admin: 130_000,
  payments: 95_000,
  kiosk_pos: 110_000,
  offline_node: 180_000,
  rescue_usb: 65_000,
  domain: 65_000,
  chatbot: 150_000,
  database: 75_000,
  api: 130_000,
  dashboard: 95_000,
  multicurrency: 60_000,
  i18n: 60_000,
  notifications: 50_000,
  roles: 95_000,
  whatsapp_bot: 110_000,
  offline_sync: 150_000,
  multi_branch: 190_000,
}

const DESIGN_ARS: Record<string, number> = {
  template: 0,
  custom: 190_000,
  branding: 320_000,
}

// Referencia fija para adicionales sin tarifa internacional propia. Los planes
// base usan siempre USD_INTL del catálogo y nunca esta conversión.
const ADDON_ARS_PER_USD = 1150n

function getListedPriceCents(ars: number, currency: QuoteCurrency): bigint {
  const cents = BigInt(ars) * 100n
  return currency === 'ARS' ? cents : (cents + ADDON_ARS_PER_USD / 2n) / ADDON_ARS_PER_USD
}

function requirePrice(prices: Record<string, number>, id: string): number {
  const price = prices[id]
  if (price === undefined) throw new Error(`Unknown quote price: ${id}`)
  return price
}

export function getProjectServiceId(id: string): ServiceRateCard['id'] {
  const serviceId = PROJECT_SERVICES[id]
  if (!serviceId) throw new Error(`Unknown quote project: ${id}`)
  return serviceId
}

export function getProjectPriceCents(id: string, currency: QuoteCurrency): bigint {
  const setup = UNIFIED_PRICING[getProjectServiceId(id)].setup
  return BigInt(currency === 'ARS' ? setup.numericARS : setup.numericUsdIntl) * 100n
}

export function getProjectMonthlyPrice(id: string, currency: QuoteCurrency): string {
  const monthly = UNIFIED_PRICING[getProjectServiceId(id)].monthly
  return currency === 'ARS' ? monthly.ARS_PYME : monthly.USD_INTL
}

export function getAddonPriceCents(id: string, currency: QuoteCurrency): bigint {
  return getListedPriceCents(requirePrice(ADDONS_ARS, id), currency)
}

export function getDesignPriceCents(id: string, currency: QuoteCurrency): bigint {
  return getListedPriceCents(requirePrice(DESIGN_ARS, id), currency)
}

export function formatQuoteMoney(cents: bigint, currency: QuoteCurrency): string {
  const units = cents / 100n
  const fraction = cents % 100n
  const decimals = fraction ? `,${fraction.toString().padStart(2, '0')}` : ''
  return `${currency === 'ARS' ? '$' : 'USD '}${units.toLocaleString('es-AR')}${decimals}`
}
