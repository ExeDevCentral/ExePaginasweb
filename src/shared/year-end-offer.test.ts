import { describe, expect, it } from 'vitest'
import {
  calculateOffer,
  describeOffer,
  formatOfferMoney,
  isYearEndOfferActive,
  PAYMENT_COUNTS,
} from './year-end-offer'
import { UNIFIED_PRICING, type PricingTier } from './pricing-catalog'

describe('year-end offer', () => {
  it('expires at midnight in Argentina', () => {
    expect(isYearEndOfferActive(Date.parse('2027-01-01T02:59:59.999Z'))).toBe(true)
    expect(isYearEndOfferActive(Date.parse('2027-01-01T03:00:00Z'))).toBe(false)
  })

  it('calculates the proposed discounts from the catalog', () => {
    expect(calculateOffer('landing-express', 'ARS_PYME', 1).totalCents).toBe(38_250_000n)
    expect(calculateOffer('landing-express', 'ARS_PYME', 3).installmentCents).toBe(13_500_000n)
    expect(calculateOffer('landing-express', 'ARS_PYME', 6).installmentCents).toBe(7_125_000n)
  })

  it('preserves the total when installments require rounding', () => {
    const tiers: PricingTier[] = ['ARS_PYME', 'USD_AR', 'USD_INTL']
    for (const serviceId of Object.keys(UNIFIED_PRICING) as (keyof typeof UNIFIED_PRICING)[]) {
      for (const tier of tiers) {
        for (const payments of PAYMENT_COUNTS) {
          const offer = calculateOffer(serviceId, tier, payments)
          expect(offer.installmentCents * BigInt(payments - 1) + offer.lastInstallmentCents).toBe(
            offer.totalCents
          )
          expect(offer.lastInstallmentCents).toBeGreaterThan(0n)
          expect(offer.totalCents + offer.savingsCents).toBe(offer.originalCents)
        }
      }
    }
  })

  it('formats amounts and includes the chosen terms in the inquiry', () => {
    expect(formatOfferMoney(123_456n, 'ARS')).toBe('$1.234,56')
    expect(describeOffer('landing-express', 'ARS_PYME', 3)).toContain('3 cuotas de $135.000')
  })
})
