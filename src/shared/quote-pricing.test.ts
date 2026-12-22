import { describe, expect, it } from 'vitest'
import { UNIFIED_PRICING } from './pricing-catalog'
import {
  formatQuoteMoney,
  getAddonPriceCents,
  getDesignPriceCents,
  getProjectMonthlyPrice,
  getProjectPriceCents,
  getProjectServiceId,
} from './quote-pricing'

describe('shared quote pricing', () => {
  it('uses the catalog for Argentine and international base prices', () => {
    for (const id of [
      'landing',
      'institucional',
      'ecommerce',
      'reservas',
      'webapp',
      'crm',
      'linux-pos',
      'edge-server',
    ]) {
      const card = UNIFIED_PRICING[getProjectServiceId(id)]
      expect(getProjectPriceCents(id, 'ARS')).toBe(BigInt(card.setup.numericARS) * 100n)
      expect(getProjectPriceCents(id, 'USD')).toBe(BigInt(card.setup.numericUsdIntl) * 100n)
      expect(getProjectMonthlyPrice(id, 'USD')).toBe(card.monthly.USD_INTL)
    }
    expect(formatQuoteMoney(getProjectPriceCents('ecommerce', 'ARS'), 'ARS')).toBe('$850.000')
    expect(formatQuoteMoney(getProjectPriceCents('ecommerce', 'USD'), 'USD')).toBe('USD 1.150')
  })

  it('calculates extras in the selected currency without floating point totals', () => {
    const total =
      getProjectPriceCents('landing', 'USD') +
      getAddonPriceCents('payments', 'USD') +
      getDesignPriceCents('template', 'USD')
    expect(total).toBe(55000n + 8261n)
    expect(formatQuoteMoney(total, 'USD')).toBe('USD 632,61')
    expect(getDesignPriceCents('template', 'ARS')).toBe(0n)
  })
})
