/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Fuente Única de Verdad (SSOT) de Precios para Classic, V2 Cloud Utility,
 * Cotizador, Tienda (/tienda), División Linux (/linux), Dashboard y APIs.
 *
 * Estructura en 3 niveles comerciales (referencia mercado Dic 2026: USD/ARS ~$1.650):
 * 1. ARS_PYME : PyMEs, comercios y emprendedores de Argentina (en Pesos ARS).
 * 2. USD_AR   : Empresas y PyMEs de Argentina en USD con ~30% de bonificación local sobre tarifa internacional.
 * 3. USD_INTL : Tarifa Internacional Global (EE. UU., Europa Occidental, Exterior).
 */

export type PricingTier = 'ARS_PYME' | 'USD_AR' | 'USD_INTL'

export type LegacyCurrency = 'ARS' | 'USD'

/** Paridad de referencia ARS por 1 USD (Dic 2026: oficial ~$1.655, MEP ~$1.660, blue ~$1.705). */
export const REFERENCE_ARS_PER_USD = 1650n

/** Precio por terminal adicional en migración de flota Linux POS. */
export const LINUX_EXTRA_PC_PRICE = {
  ars: 240_000,
  usdAr: 250,
  usdIntl: 350,
} as const

/** Valor de referencia de reemplazo de una PC de caja nueva con licencia comercial. */
export const NEW_PC_BENCHMARK = {
  ars: 1_150_000,
  usd: 900,
} as const

export type MaintenancePlanId =
  'mantenimiento-basico' | 'mantenimiento-avanzado' | 'mantenimiento-premium'

export interface MaintenancePlanRate {
  readonly id: MaintenancePlanId
  readonly tier: 'basico' | 'avanzado' | 'premium'
  readonly nombre: string
  readonly ARS_PYME: string
  readonly USD_AR: string
  readonly USD_INTL: string
  readonly numericARS: number
  readonly numericUsdAr: number
  readonly numericUsdIntl: number
}

export const MAINTENANCE_PLANS: Record<MaintenancePlanId, MaintenancePlanRate> = {
  'mantenimiento-basico': {
    id: 'mantenimiento-basico',
    tier: 'basico',
    nombre: 'Abono Básico',
    ARS_PYME: '$45.000/mes',
    USD_AR: 'u$s 49/mes',
    USD_INTL: 'USD 69/mes',
    numericARS: 45_000,
    numericUsdAr: 49,
    numericUsdIntl: 69,
  },
  'mantenimiento-avanzado': {
    id: 'mantenimiento-avanzado',
    tier: 'avanzado',
    nombre: 'Abono Avanzado',
    ARS_PYME: '$79.000/mes',
    USD_AR: 'u$s 79/mes',
    USD_INTL: 'USD 119/mes',
    numericARS: 79_000,
    numericUsdAr: 79,
    numericUsdIntl: 119,
  },
  'mantenimiento-premium': {
    id: 'mantenimiento-premium',
    tier: 'premium',
    nombre: 'Abono Premium',
    ARS_PYME: '$185.000/mes',
    USD_AR: 'u$s 169/mes',
    USD_INTL: 'USD 249/mes',
    numericARS: 185_000,
    numericUsdAr: 169,
    numericUsdIntl: 249,
  },
} as const

export interface ServiceRateCard {
  readonly id:
    | 'landing-express'
    | 'sitio-institucional'
    | 'sistema-reservas'
    | 'tienda-turnos'
    | 'automatizacion-ia'
    | 'saas-medida'
    | 'linux-pos'
    | 'linux-lan-server'
  readonly code: string
  readonly setup: {
    readonly ARS_PYME: string
    readonly USD_AR: string
    readonly USD_INTL: string
    /** Numeric values for calculators */
    readonly numericARS: number
    readonly numericUsdAr: number
    readonly numericUsdIntl: number
  }
  readonly monthly: {
    readonly ARS_PYME: string
    readonly USD_AR: string
    readonly USD_INTL: string
  }
  readonly discountPercentAr: number
}

function monthlyFromPlan(planId: MaintenancePlanId): ServiceRateCard['monthly'] {
  const plan = MAINTENANCE_PLANS[planId]
  return {
    ARS_PYME: plan.ARS_PYME,
    USD_AR: plan.USD_AR,
    USD_INTL: plan.USD_INTL,
  }
}

export const UNIFIED_PRICING: Record<ServiceRateCard['id'], ServiceRateCard> = {
  'landing-express': {
    id: 'landing-express',
    code: 'web-express-72h',
    setup: {
      ARS_PYME: '$490.000',
      USD_AR: 'u$s 690',
      USD_INTL: 'USD 990',
      numericARS: 490_000,
      numericUsdAr: 690,
      numericUsdIntl: 990,
    },
    monthly: monthlyFromPlan('mantenimiento-basico'),
    discountPercentAr: 30,
  },
  'sitio-institucional': {
    id: 'sitio-institucional',
    code: 'web-institucional',
    setup: {
      ARS_PYME: '$790.000',
      USD_AR: 'u$s 1.150',
      USD_INTL: 'USD 1.650',
      numericARS: 790_000,
      numericUsdAr: 1_150,
      numericUsdIntl: 1_650,
    },
    monthly: monthlyFromPlan('mantenimiento-basico'),
    discountPercentAr: 30,
  },
  'sistema-reservas': {
    id: 'sistema-reservas',
    code: 'booking-engine',
    setup: {
      ARS_PYME: '$950.000',
      USD_AR: 'u$s 1.540',
      USD_INTL: 'USD 2.200',
      numericARS: 950_000,
      numericUsdAr: 1_540,
      numericUsdIntl: 2_200,
    },
    monthly: monthlyFromPlan('mantenimiento-avanzado'),
    discountPercentAr: 30,
  },
  'tienda-turnos': {
    id: 'tienda-turnos',
    code: 'biz-commerce-pro',
    setup: {
      ARS_PYME: '$1.150.000',
      USD_AR: 'u$s 1.820',
      USD_INTL: 'USD 2.600',
      numericARS: 1_150_000,
      numericUsdAr: 1_820,
      numericUsdIntl: 2_600,
    },
    monthly: monthlyFromPlan('mantenimiento-avanzado'),
    discountPercentAr: 30,
  },
  'automatizacion-ia': {
    id: 'automatizacion-ia',
    code: 'ai-ops-engine',
    setup: {
      ARS_PYME: '$890.000',
      USD_AR: 'u$s 1.250',
      USD_INTL: 'USD 1.800',
      numericARS: 890_000,
      numericUsdAr: 1_250,
      numericUsdIntl: 1_800,
    },
    monthly: monthlyFromPlan('mantenimiento-avanzado'),
    discountPercentAr: 31,
  },
  'saas-medida': {
    id: 'saas-medida',
    code: 'enterprise-saas',
    setup: {
      ARS_PYME: 'Desde $2.400.000',
      USD_AR: 'Desde u$s 3.150',
      USD_INTL: 'From USD 4.500',
      numericARS: 2_400_000,
      numericUsdAr: 3_150,
      numericUsdIntl: 4_500,
    },
    monthly: monthlyFromPlan('mantenimiento-premium'),
    discountPercentAr: 30,
  },
  'linux-pos': {
    id: 'linux-pos',
    code: 'linux-kiosk-pos',
    setup: {
      ARS_PYME: '$590.000',
      USD_AR: 'u$s 690',
      USD_INTL: 'USD 990',
      numericARS: 590_000,
      numericUsdAr: 690,
      numericUsdIntl: 990,
    },
    monthly: monthlyFromPlan('mantenimiento-basico'),
    discountPercentAr: 30,
  },
  'linux-lan-server': {
    id: 'linux-lan-server',
    code: 'linux-lan-node',
    setup: {
      ARS_PYME: '$1.190.000',
      USD_AR: 'u$s 1.390',
      USD_INTL: 'USD 1.990',
      numericARS: 1_190_000,
      numericUsdAr: 1_390,
      numericUsdIntl: 1_990,
    },
    monthly: monthlyFromPlan('mantenimiento-avanzado'),
    discountPercentAr: 30,
  },
} as const

export function formatTierSetup(
  serviceId: ServiceRateCard['id'],
  tier: PricingTier
): { primary: string; strikeIntl?: string; badge?: string } {
  const card = UNIFIED_PRICING[serviceId]
  if (tier === 'ARS_PYME') {
    return {
      primary: card.setup.ARS_PYME,
      badge: 'PyME AR',
    }
  }
  if (tier === 'USD_AR') {
    return {
      primary: card.setup.USD_AR,
      strikeIntl: card.setup.USD_INTL,
      badge: `-${card.discountPercentAr}% Bonificación AR`,
    }
  }
  return {
    primary: card.setup.USD_INTL,
    badge: 'Global Rate',
  }
}
