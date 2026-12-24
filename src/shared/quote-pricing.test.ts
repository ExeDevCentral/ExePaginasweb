import { describe, expect, it } from 'vitest'
import { UNIFIED_PRICING } from './pricing-catalog'
import {
  calculateQuoteTotalCents,
  formatQuoteMoney,
  getAddonPriceCents,
  getDesignPriceCents,
  getIncludedAddonsForProject,
  getProjectMonthlyPrice,
  getProjectPriceCents,
  getProjectServiceId,
  isAddonApplicableToProject,
} from './quote-pricing'

describe('shared quote pricing', () => {
  it('uses the catalog for Argentine and international base prices across distinct services', () => {
    for (const id of [
      'landing',
      'institucional',
      'ecommerce',
      'reservas',
      'automatizacion',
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

    expect(getProjectPriceCents('landing', 'ARS')).not.toBe(
      getProjectPriceCents('institucional', 'ARS')
    )
    expect(getProjectPriceCents('reservas', 'ARS')).not.toBe(
      getProjectPriceCents('ecommerce', 'ARS')
    )
    expect(formatQuoteMoney(getProjectPriceCents('ecommerce', 'ARS'), 'ARS')).toBe('$1.150.000')
    expect(formatQuoteMoney(getProjectPriceCents('ecommerce', 'USD'), 'USD')).toBe('USD 2.600')
  })

  it('calculates extras in clean round USD integers without floating point totals', () => {
    const total =
      getProjectPriceCents('landing', 'USD') +
      getAddonPriceCents('payments', 'USD') +
      getDesignPriceCents('template', 'USD')
    expect(total).toBe(99_000n + 25_000n)
    expect(formatQuoteMoney(total, 'USD')).toBe('USD 1.240')
    expect(getDesignPriceCents('template', 'ARS')).toBe(0n)
  })

  it('never double-charges included modules or irrelevant addons for a project', () => {
    expect(getIncludedAddonsForProject('ecommerce')).toEqual(['admin', 'payments', 'database'])
    expect(isAddonApplicableToProject('kiosk_pos', 'landing')).toBe(false)
    expect(isAddonApplicableToProject('domain', 'linux-pos')).toBe(false)

    // Si alguien pasa 'admin', 'payments' o 'kiosk_pos' en Tienda Online, solo suma lo extra real ('i18n')
    const base = getProjectPriceCents('ecommerce', 'ARS')
    const withIncluded = calculateQuoteTotalCents(
      'ecommerce',
      ['admin', 'payments', 'database', 'i18n'],
      'template',
      'ARS'
    )
    expect(withIncluded).toBe(base + getAddonPriceCents('i18n', 'ARS'))

    const landingWithLinuxAddon = calculateQuoteTotalCents(
      'landing',
      ['kiosk_pos'],
      'template',
      'ARS'
    )
    expect(landingWithLinuxAddon).toBe(getProjectPriceCents('landing', 'ARS'))
  })
})
