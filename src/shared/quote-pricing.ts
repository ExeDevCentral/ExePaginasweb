import { UNIFIED_PRICING, type ServiceRateCard } from './pricing-catalog'

export type QuoteCurrency = 'ARS' | 'USD'

interface MoneyPair {
  readonly ars: number
  readonly usd: number
}

const PROJECT_SERVICES: Record<string, ServiceRateCard['id']> = {
  landing: 'landing-express',
  institucional: 'sitio-institucional',
  reservas: 'sistema-reservas',
  ecommerce: 'tienda-turnos',
  automatizacion: 'automatizacion-ia',
  webapp: 'saas-medida',
  crm: 'saas-medida',
  'linux-pos': 'linux-pos',
  'edge-server': 'linux-lan-server',
}

// Valores orientativos de adicionales con tarifa explícita en ARS y USD (sin decimales rotos).
const ADDON_PRICES: Record<string, MoneyPair> = {
  admin: { ars: 180_000, usd: 320 },
  payments: { ars: 140_000, usd: 250 },
  kiosk_pos: { ars: 150_000, usd: 260 },
  offline_node: { ars: 240_000, usd: 420 },
  rescue_usb: { ars: 85_000, usd: 150 },
  domain: { ars: 80_000, usd: 120 },
  chatbot: { ars: 220_000, usd: 390 },
  database: { ars: 110_000, usd: 190 },
  api: { ars: 190_000, usd: 340 },
  dashboard: { ars: 140_000, usd: 250 },
  multicurrency: { ars: 90_000, usd: 160 },
  i18n: { ars: 95_000, usd: 170 },
  notifications: { ars: 75_000, usd: 130 },
  roles: { ars: 140_000, usd: 250 },
  whatsapp_bot: { ars: 160_000, usd: 280 },
  offline_sync: { ars: 220_000, usd: 380 },
  multi_branch: { ars: 280_000, usd: 480 },
}

const DESIGN_PRICES: Record<string, MoneyPair> = {
  template: { ars: 0, usd: 0 },
  custom: { ars: 260_000, usd: 450 },
  branding: { ars: 420_000, usd: 750 },
}

const INCLUDED_ADDONS_BY_PROJECT: Record<string, readonly string[]> = {
  landing: [],
  institucional: [],
  reservas: ['admin', 'payments', 'database', 'notifications'],
  ecommerce: ['admin', 'payments', 'database'],
  automatizacion: ['api', 'chatbot'],
  webapp: ['admin', 'database', 'roles', 'dashboard'],
  crm: ['admin', 'database', 'roles', 'dashboard'],
  'linux-pos': ['kiosk_pos', 'rescue_usb'],
  'edge-server': ['offline_node', 'database'],
}

const LINUX_HARDWARE_ADDONS = new Set(['kiosk_pos', 'offline_node', 'rescue_usb'])
const WEB_MARKETING_ONLY_ADDONS = new Set([
  'domain',
  'i18n',
  'multicurrency',
  'chatbot',
  'whatsapp_bot',
])

function requirePrice(prices: Record<string, MoneyPair>, id: string): MoneyPair {
  const pair = prices[id]
  if (!pair) throw new Error(`Unknown quote price: ${id}`)
  return pair
}

function pairToCents(pair: MoneyPair, currency: QuoteCurrency): bigint {
  return BigInt(currency === 'ARS' ? pair.ars : pair.usd) * 100n
}

export function getProjectServiceId(id: string): ServiceRateCard['id'] {
  const serviceId = PROJECT_SERVICES[id]
  if (!serviceId) throw new Error(`Unknown quote project: ${id}`)
  return serviceId
}

export function getIncludedAddonsForProject(
  projectId: string | null | undefined
): readonly string[] {
  if (!projectId) return []
  return INCLUDED_ADDONS_BY_PROJECT[projectId] ?? []
}

export function isAddonApplicableToProject(
  addonId: string,
  projectId: string | null | undefined
): boolean {
  if (!projectId) return true
  if (
    (projectId === 'landing' || projectId === 'institucional' || projectId === 'automatizacion') &&
    LINUX_HARDWARE_ADDONS.has(addonId)
  ) {
    return false
  }
  if (
    (projectId === 'linux-pos' || projectId === 'edge-server') &&
    WEB_MARKETING_ONLY_ADDONS.has(addonId)
  ) {
    return false
  }
  return true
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
  return pairToCents(requirePrice(ADDON_PRICES, id), currency)
}

export function getDesignPriceCents(id: string, currency: QuoteCurrency): bigint {
  return pairToCents(requirePrice(DESIGN_PRICES, id), currency)
}

export function calculateQuoteTotalCents(
  projectId: string,
  featureIds: Iterable<string>,
  designTier: string,
  currency: QuoteCurrency
): bigint {
  const included = new Set(getIncludedAddonsForProject(projectId))
  let cents = getProjectPriceCents(projectId, currency)
  const seen = new Set<string>()
  for (const id of featureIds) {
    if (seen.has(id) || included.has(id) || !isAddonApplicableToProject(id, projectId)) continue
    seen.add(id)
    cents += getAddonPriceCents(id, currency)
  }
  return cents + getDesignPriceCents(designTier, currency)
}

export function formatQuoteMoney(cents: bigint, currency: QuoteCurrency): string {
  const units = cents / 100n
  const fraction = cents % 100n
  const decimals = fraction ? `,${fraction.toString().padStart(2, '0')}` : ''
  return `${currency === 'ARS' ? '$' : 'USD '}${units.toLocaleString('es-AR')}${decimals}`
}
