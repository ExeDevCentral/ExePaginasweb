/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Unit tests for unified pricing catalog across Classic, V2, Store, Linux, and QuoteBuilder.
 */
import { describe, expect, it } from 'vitest'
import { PLAN_CATALOG } from '../core/domain/planCatalog'
import { formatTierSetup, MAINTENANCE_PLANS, UNIFIED_PRICING } from './pricing-catalog'

describe('UNIFIED_PRICING catalog (Classic + V2 + Store SSOT)', () => {
  it('enforces ~30% discount for Argentina USD_AR compared to USD_INTL across all 8 services', () => {
    const cards = Object.values(UNIFIED_PRICING)
    expect(cards).toHaveLength(8)
    for (const card of cards) {
      expect(card.setup.numericUsdAr).toBeLessThan(card.setup.numericUsdIntl)
      expect(card.discountPercentAr).toBeGreaterThanOrEqual(30)
      expect(card.discountPercentAr).toBeLessThanOrEqual(35)
    }
  })

  it('keeps PLAN_CATALOG strictly synchronized with MAINTENANCE_PLANS', () => {
    for (const entry of PLAN_CATALOG) {
      const rate = MAINTENANCE_PLANS[entry.id]
      expect(entry.precio).toBe(rate.numericARS)
      expect(entry.precioUSD).toBe(rate.numericUsdAr)
      expect(entry.nombre).toBe(rate.nombre)
    }
  })

  it('formats ARS_PYME, USD_AR (with international anchor strike), and USD_INTL properly', () => {
    const arPyme = formatTierSetup('linux-pos', 'ARS_PYME')
    expect(arPyme.primary).toBe('$590.000')
    expect(arPyme.badge).toBe('PyME AR')

    const usdAr = formatTierSetup('linux-pos', 'USD_AR')
    expect(usdAr.primary).toBe('u$s 690')
    expect(usdAr.strikeIntl).toBe('USD 990')
    expect(usdAr.badge).toContain('-30%')

    const intl = formatTierSetup('linux-pos', 'USD_INTL')
    expect(intl.primary).toBe('USD 990')
  })
})
