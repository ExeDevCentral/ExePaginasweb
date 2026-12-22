import { UNIFIED_PRICING, type PricingTier, type ServiceRateCard } from './pricing-catalog'

export const OFFER_END = '2027-01-01T00:00:00-03:00'
export const PAYMENT_COUNTS = [1, 3, 6] as const
export type PaymentCount = (typeof PAYMENT_COUNTS)[number]

const DISCOUNTS: Record<PaymentCount, bigint> = { 1: 15n, 3: 10n, 6: 5n }

export function isYearEndOfferActive(now = Date.now()): boolean {
  return now < Date.parse(OFFER_END)
}

export function calculateOffer(
  serviceId: ServiceRateCard['id'],
  tier: PricingTier,
  payments: PaymentCount
) {
  const setup = UNIFIED_PRICING[serviceId].setup
  const units =
    tier === 'ARS_PYME'
      ? setup.numericARS
      : tier === 'USD_AR'
        ? setup.numericUsdAr
        : setup.numericUsdIntl
  const originalCents = BigInt(units) * 100n
  const discount = DISCOUNTS[payments]
  const totalCents = (originalCents * (100n - discount) + 50n) / 100n
  const count = BigInt(payments)
  const installmentCents = (totalCents + count - 1n) / count
  const lastInstallmentCents = totalCents - installmentCents * (count - 1n)
  return {
    originalCents,
    totalCents,
    savingsCents: originalCents - totalCents,
    installmentCents,
    lastInstallmentCents,
    discount: Number(discount),
    currency: tier === 'ARS_PYME' ? ('ARS' as const) : ('USD' as const),
    payments,
  }
}

export function formatOfferMoney(cents: bigint, currency: 'ARS' | 'USD'): string {
  const units = cents / 100n
  const fraction = cents % 100n
  const decimals = fraction ? `,${fraction.toString().padStart(2, '0')}` : ''
  return `${currency === 'ARS' ? '$' : 'USD '}${units.toLocaleString('es-AR')}${decimals}`
}

export function describeOffer(
  serviceId: ServiceRateCard['id'],
  tier: PricingTier,
  payments: PaymentCount
): string {
  const offer = calculateOffer(serviceId, tier, payments)
  const amount = formatOfferMoney(offer.installmentCents, offer.currency)
  const last =
    offer.lastInstallmentCents === offer.installmentCents
      ? ''
      : `, última ${formatOfferMoney(offer.lastInstallmentCents, offer.currency)}`
  return `Promoción fin de año · ${payments === 1 ? '1 pago' : `${payments} cuotas`} de ${amount}${last} · Total ${formatOfferMoney(offer.totalCents, offer.currency)} · ${offer.discount}% de descuento · válida hasta el 31/12/2026`
}
