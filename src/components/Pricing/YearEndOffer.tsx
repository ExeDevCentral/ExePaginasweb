'use client'

import type { PricingTier, ServiceRateCard } from '@/shared/pricing-catalog'
import {
  calculateOffer,
  formatOfferMoney,
  PAYMENT_COUNTS,
  type PaymentCount,
} from '@/shared/year-end-offer'
import { useYearEndOffer } from '@/shared/use-year-end-offer'
import styles from './YearEndOffer.module.css'

const COPY = {
  es: {
    badge: 'Edición fin de año',
    choose: 'Elegí cómo pagar',
    once: '1 pago',
    installments: 'cuotas',
    recommended: 'Recomendado',
    total: 'Total',
    save: 'Ahorrás',
    until: 'Hasta el 31 de diciembre de 2026',
    last: 'Última cuota',
    setup: 'Desarrollo',
  },
  en: {
    badge: 'Year-end offer',
    choose: 'Choose how to pay',
    once: '1 payment',
    installments: 'payments',
    recommended: 'Recommended',
    total: 'Total',
    save: 'Save',
    until: 'Until December 31, 2026',
    last: 'Last payment',
    setup: 'Development',
  },
  'pt-BR': {
    badge: 'Oferta de fim de ano',
    choose: 'Escolha como pagar',
    once: '1 pagamento',
    installments: 'parcelas',
    recommended: 'Recomendado',
    total: 'Total',
    save: 'Economia',
    until: 'Até 31 de dezembro de 2026',
    last: 'Última parcela',
    setup: 'Desenvolvimento',
  },
  de: {
    badge: 'Jahresendangebot',
    choose: 'Zahlungsweise wählen',
    once: '1 Zahlung',
    installments: 'Raten',
    recommended: 'Empfohlen',
    total: 'Gesamt',
    save: 'Ersparnis',
    until: 'Bis 31. Dezember 2026',
    last: 'Letzte Rate',
    setup: 'Entwicklung',
  },
  fr: {
    badge: 'Offre de fin d’année',
    choose: 'Choisir le paiement',
    once: '1 paiement',
    installments: 'échéances',
    recommended: 'Recommandé',
    total: 'Total',
    save: 'Économie',
    until: 'Jusqu’au 31 décembre 2026',
    last: 'Dernière échéance',
    setup: 'Développement',
  },
  ar: {
    badge: 'عرض نهاية العام',
    choose: 'اختر طريقة الدفع',
    once: 'دفعة واحدة',
    installments: 'دفعات',
    recommended: 'موصى به',
    total: 'الإجمالي',
    save: 'التوفير',
    until: 'حتى 31 ديسمبر 2026',
    last: 'الدفعة الأخيرة',
    setup: 'التطوير',
  },
  'zh-CN': {
    badge: '年末优惠',
    choose: '选择付款方式',
    once: '一次付款',
    installments: '期付款',
    recommended: '推荐',
    total: '总计',
    save: '节省',
    until: '有效至 2026 年 12 月 31 日',
    last: '最后一期',
    setup: '开发费用',
  },
} as const

interface YearEndOfferProps {
  serviceId: ServiceRateCard['id']
  tier: PricingTier
  payments: PaymentCount
  onPaymentsChange: (payments: PaymentCount) => void
  language?: string
}

export default function YearEndOffer({
  serviceId,
  tier,
  payments,
  onPaymentsChange,
  language = 'es',
}: YearEndOfferProps) {
  const isActive = useYearEndOffer()
  if (!isActive) return null
  const copy = COPY[language as keyof typeof COPY] ?? COPY.es
  const offer = calculateOffer(serviceId, tier, payments)
  const money = (cents: bigint) => formatOfferMoney(cents, offer.currency)

  return (
    <section className={styles.offer} aria-label={copy.badge}>
      <div className={styles.header}>
        <span className={styles.badge}>
          <span className={styles.spark} aria-hidden="true" />
          {copy.badge}
        </span>
        <span className={styles.discount}>−{offer.discount}%</span>
      </div>
      <fieldset className={styles.options}>
        <legend>{copy.choose}</legend>
        <div className={styles.segments}>
          {PAYMENT_COUNTS.map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={payments === count}
              aria-label={count === 3 ? `3 ${copy.installments} · ${copy.recommended}` : undefined}
              onClick={() => onPaymentsChange(count)}
              className={styles.segment}
            >
              {count === 1 ? copy.once : `${count} ${copy.installments}`}
              {count === 3 && <span className={styles.recommendedDot} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </fieldset>
      <div className={styles.receipt} aria-live="polite" aria-atomic="true">
        <div className={styles.amount}>
          {payments > 1 && <span className={styles.multiplier}>{payments} × </span>}
          {money(offer.installmentCents)}
        </div>
        <div className={styles.details}>
          <span>
            {copy.total} <strong>{money(offer.totalCents)}</strong>
          </span>
          <span>
            {copy.save} <strong>{money(offer.savingsCents)}</strong>
          </span>
        </div>
        {offer.lastInstallmentCents !== offer.installmentCents && (
          <p className={styles.note}>
            {copy.last} {money(offer.lastInstallmentCents)}
          </p>
        )}
      </div>
      <div className={styles.footer}>
        <span>{copy.setup}</span>
        <s>{money(offer.originalCents)}</s>
        <span className={styles.date}>{copy.until}</span>
      </div>
    </section>
  )
}
