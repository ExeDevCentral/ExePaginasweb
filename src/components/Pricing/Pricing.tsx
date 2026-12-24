/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import React, { useEffect, useState } from 'react'
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { ti } from '@/core/i18n/typedT'
import {
  CyberCheckMark,
  CyberCoinCurrency,
  WhatsAppLiveIcon,
  CyberCountryFlag,
  CyberGlobeIcon,
} from '@/components/ui/MagnificentIcons'
import ExeFeatureList from '@/components/ui/ExeFeatureList'
import ROICalculator from './ROICalculator'
import { getWhatsAppUrl } from '@/core/utils/whatsappUtils'
import HudButton from '@/components/HudButton'
import { type PricingTier, UNIFIED_PRICING } from '@/shared/pricing-catalog'
import {
  readStoredPricingTier,
  writeStoredPricingTier,
  resolveMarketPricingTier,
} from '@/shared/pricing-preference'
import YearEndOffer from './YearEndOffer'
import labelStyles from './PricingLabels.module.css'
import { useYearEndOffer } from '@/shared/use-year-end-offer'
import { describeOffer, type PaymentCount } from '@/shared/year-end-offer'
import { NAVBAR_SCROLL_OFFSET, scrollToAnchorWithSettle } from '@/shared/scrollUtils'
import { createRevealTransition, MOTION } from '@/lib/motion'

interface PlanData {
  tKey: 'landing' | 'ecommerce'
  setupFee: { ARS: string; USD: string; USD_INTL: string; discountAr: number }
  monthlyFee: { ARS: string; USD: string; USD_INTL: string }
  includedFeatures: boolean[]
  popular: boolean
}

const stripMonthlySuffix = (value: string) => value.replace(/\/mes$/, '')

const PRICING_PLANS: PlanData[] = [
  {
    tKey: 'landing',
    setupFee: {
      ARS: UNIFIED_PRICING['landing-express'].setup.ARS_PYME,
      USD: UNIFIED_PRICING['landing-express'].setup.USD_AR,
      USD_INTL: UNIFIED_PRICING['landing-express'].setup.USD_INTL,
      discountAr: UNIFIED_PRICING['landing-express'].discountPercentAr,
    },
    monthlyFee: {
      ARS: stripMonthlySuffix(UNIFIED_PRICING['landing-express'].monthly.ARS_PYME),
      USD: stripMonthlySuffix(UNIFIED_PRICING['landing-express'].monthly.USD_AR),
      USD_INTL: stripMonthlySuffix(UNIFIED_PRICING['landing-express'].monthly.USD_INTL),
    },
    includedFeatures: [true, true, true, true, false, false],
    popular: false,
  },
  {
    tKey: 'ecommerce',
    setupFee: {
      ARS: UNIFIED_PRICING['tienda-turnos'].setup.ARS_PYME,
      USD: UNIFIED_PRICING['tienda-turnos'].setup.USD_AR,
      USD_INTL: UNIFIED_PRICING['tienda-turnos'].setup.USD_INTL,
      discountAr: UNIFIED_PRICING['tienda-turnos'].discountPercentAr,
    },
    monthlyFee: {
      ARS: stripMonthlySuffix(UNIFIED_PRICING['tienda-turnos'].monthly.ARS_PYME),
      USD: stripMonthlySuffix(UNIFIED_PRICING['tienda-turnos'].monthly.USD_AR),
      USD_INTL: stripMonthlySuffix(UNIFIED_PRICING['tienda-turnos'].monthly.USD_INTL),
    },
    includedFeatures: [true, true, true, true, true, true],
    popular: true,
  },
]

const PricingCard = ({
  plan,
  index,
  tier,
}: {
  plan: PlanData
  index: number
  tier: PricingTier
}) => {
  const { t, i18n } = useTranslation()
  const [payments, setPayments] = useState<PaymentCount>(3)
  const isOfferActive = useYearEndOffer()
  const serviceId = plan.tKey === 'landing' ? 'landing-express' : 'tienda-turnos'
  const currency: 'ARS' | 'USD' = tier === 'ARS_PYME' ? 'ARS' : 'USD'
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rectRef = React.useRef<{ left: number; top: number } | null>(null)

  function handleMouseEnter(e: React.MouseEvent<HTMLDivElement>) {
    const { left, top } = e.currentTarget.getBoundingClientRect()
    rectRef.current = { left, top }
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!rectRef.current) {
      const { left, top } = e.currentTarget.getBoundingClientRect()
      rectRef.current = { left, top }
    }
    mouseX.set(e.clientX - rectRef.current.left)
    mouseY.set(e.clientY - rectRef.current.top)
  }

  function handleMouseLeave() {
    rectRef.current = null
  }

  const handleRequestClick = () => {
    if (isOfferActive) {
      window.open(
        getWhatsAppUrl(
          `Hola Exequiel, quiero consultar por ${plan.tKey === 'landing' ? 'Landing Express' : 'Tienda / Turnos'}. ${describeOffer(serviceId, tier, payments)}.`
        ),
        '_blank',
        'noopener,noreferrer'
      )
      return
    }
    if (currency === 'ARS') {
      // Abrir WhatsApp con cotización en pesos
      const message = `¡Hola Exequiel! Me interesa el desarrollo de ${plan.tKey === 'landing' ? 'Landing Page' : 'E-Commerce / Reservas'} (${plan.setupFee.ARS}, 1 solo pago). Quisiera coordinar una propuesta técnica. 👋`
      window.open(getWhatsAppUrl(message), '_blank')
    } else {
      // Para USD, ir a la sección de contacto si existe, o redirigir al cotizador
      const contactSection = document.getElementById('contact')
      if (contactSection) {
        scrollToAnchorWithSettle('#contact', { offset: NAVBAR_SCROLL_OFFSET })
      } else {
        window.location.href = `/cotizador?plan=${plan.tKey}&currency=USD`
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: MOTION.reveal.y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOTION.reveal.viewport}
      transition={createRevealTransition(index * 0.08)}
      className="flex"
    >
      <div
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`fx-card-lift fx-sheen-card group relative flex-1 rounded-2xl bg-card border overflow-hidden p-5 sm:p-8 md:p-10 flex flex-col ${
          plan.popular
            ? 'border-accent-magenta/60 dark:border-emerald-400/60 shadow-xl shadow-accent-magenta/10 dark:shadow-[0_0_35px_rgba(16,185,129,0.18)] hover:shadow-accent-magenta/20 dark:hover:border-emerald-300'
            : 'border-border dark:border-emerald-500/35 dark:shadow-[0_0_20px_rgba(16,185,129,0.08)] hover:border-border dark:hover:border-emerald-400/60 dark:hover:shadow-[0_0_30px_rgba(16,185,129,0.18)]'
        }`}
      >
        {/* Bordes verdes neón finos y alargados (superior e inferior) */}
        <div className="absolute top-0 inset-x-8 sm:inset-x-14 h-[1.5px] bg-linear-to-r from-transparent via-emerald-400/90 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 inset-x-12 sm:inset-x-20 h-px bg-linear-to-r from-transparent via-emerald-500/50 to-transparent pointer-events-none" />

        <motion.div
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100"
          style={{
            background: useMotionTemplate`
            radial-gradient(
              600px circle at ${mouseX}px ${mouseY}px,
              ${plan.popular ? 'rgba(236,72,153, 0.15)' : 'rgba(16,185,129, 0.08)'},
              transparent 80%
            )
          `,
          }}
        />

        {plan.popular && (
          <>
            <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-emerald-400 to-transparent" />
            <div className="absolute -top-3.5 sm:-top-4 left-1/2 -translate-x-1/2 px-3.5 sm:px-4 py-0.5 sm:py-1 btn-soft-violet border border-violet-soft dark:border-emerald-500/40 rounded-full text-[10px] sm:text-xs font-black text-accent-violet dark:text-emerald-300 uppercase tracking-wider shadow-sm">
              {t('pricing.popular')}
            </div>
          </>
        )}

        <div className="relative z-10 flex-1 flex flex-col">
          <h3 className="text-2xl sm:text-3xl font-outfit font-black text-foreground mb-2 sm:mb-3">
            {ti(t, `pricing.${plan.tKey}_nombre`)}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mb-5 sm:mb-8 min-h-0 sm:min-h-10">
            {ti(t, `pricing.${plan.tKey}_desc`)}
          </p>

          <div className="fx-subcard-float mb-6 sm:mb-8 p-4 sm:p-6 rounded-2xl bg-muted/60 dark:bg-emerald-950/20 border border-border dark:border-emerald-500/30">
            <div className="mb-3 sm:mb-4 pb-3 sm:pb-4 border-b border-border dark:border-emerald-500/20">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                  {isOfferActive ? 'Precio habitual' : t('pricing.setup_label')}
                </p>
                {tier === 'USD_AR' && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    -{plan.setupFee.discountAr}% Bonificación AR
                  </span>
                )}
                {tier === 'ARS_PYME' && (
                  <span className={labelStyles.label}>PyME &amp; Emprendedor AR</span>
                )}
              </div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <p className="text-3xl sm:text-4xl font-outfit font-black text-foreground">
                  {tier === 'ARS_PYME'
                    ? plan.setupFee.ARS
                    : tier === 'USD_AR'
                      ? plan.setupFee.USD
                      : plan.setupFee.USD_INTL}
                </p>
                {tier === 'USD_AR' && (
                  <span className="text-sm font-mono text-muted-foreground line-through">
                    {plan.setupFee.USD_INTL} (Intl)
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                  {t('pricing.monthly_label')}
                </p>
                <span className={`${labelStyles.label} ${labelStyles.optional}`}>
                  {t('pricing.monthly_opcional_badge')}
                </span>
              </div>
              <div className="flex items-end gap-1">
                <p className="text-2xl font-outfit font-bold text-accent-cyan dark:text-emerald-400">
                  {tier === 'ARS_PYME'
                    ? plan.monthlyFee.ARS
                    : tier === 'USD_AR'
                      ? plan.monthlyFee.USD
                      : plan.monthlyFee.USD_INTL}
                </p>
                <span className="text-xs text-muted-foreground mb-1">{t('pricing.per_month')}</span>
              </div>
            </div>
          </div>

          <YearEndOffer
            serviceId={serviceId}
            tier={tier}
            payments={payments}
            onPaymentsChange={setPayments}
            language={i18n.resolvedLanguage ?? 'es'}
          />

          <ExeFeatureList
            tone={plan.popular ? 'magenta' : 'cyan'}
            className="mb-10 flex-1"
            includedTag="INCLUIDO"
            excludedTag="EN TIENDA"
            items={plan.includedFeatures.map((included, i) => ({
              key: `${plan.tKey}-feat-${i + 1}`,
              label: ti(t, `pricing.${plan.tKey}_feat_${i + 1}`),
              included,
            }))}
          />

          <div className="w-full flex justify-center">
            <HudButton
              label={
                currency === 'ARS' ? t('pricing.solicitar_pesos') : t('pricing.request_quotation')
              }
              variant={plan.popular ? 'primary' : 'secondary'}
              onClick={handleRequestClick}
              className="w-full justify-center"
              icon={currency === 'ARS' ? <WhatsAppLiveIcon size={16} /> : undefined}
              iconPosition="left"
            />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

const Pricing = () => {
  const { t } = useTranslation()
  const [tier, setTier] = useState<PricingTier>('ARS_PYME')
  const currency: 'ARS' | 'USD' = tier === 'ARS_PYME' ? 'ARS' : 'USD'

  // guardrail-ok(useEffect): sincroniza modalidad de precio persistida entre V1 y V2
  useEffect(() => {
    const storedTier = readStoredPricingTier()
    if (storedTier) setTier(resolveMarketPricingTier(storedTier))
  }, [])

  const handleTierChange = (nextTier: PricingTier) => {
    setTier(nextTier)
    writeStoredPricingTier(nextTier)
  }

  return (
    <section
      id="pricing"
      className="py-32 px-4 relative overflow-hidden bg-transparent z-10 border-y border-border/30"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-accent-cyan/5 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0)}
            className="text-accent-cyan font-bold tracking-[0.3em] uppercase text-xs mb-4"
          >
            {t('pricing.seccion_titulo')}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0.05)}
            className="text-4xl md:text-5xl lg:text-6xl font-outfit font-black text-foreground tracking-tight"
          >
            {t('pricing.heading')}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0.1)}
            className="mt-6 text-muted-foreground max-w-2xl mx-auto text-lg mb-10"
          >
            {t('pricing.descripcion')}
          </motion.p>

          {/* Selector de Moneda / Mercado en 3 Niveles (PyME AR Pesos | Empresa AR USD -30% | Global USD) */}
          <motion.div
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0.14)}
            className="inline-flex flex-wrap items-center justify-center gap-2 bg-muted border border-border rounded-2xl p-1.5 self-center mb-8"
          >
            <button
              onClick={() => handleTierChange('ARS_PYME')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                tier === 'ARS_PYME'
                  ? 'bg-linear-to-r from-accent-cyan to-accent-cyan/80 text-black shadow-lg shadow-accent-cyan/25'
                  : 'text-foreground/60 hover:text-foreground'
              }`}
            >
              <CyberCoinCurrency size={18} />
              <CyberCountryFlag code="es" size={18} />
              PyME AR ($ ARS)
            </button>
            <button
              onClick={() => handleTierChange('USD_INTL')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                tier === 'USD_INTL'
                  ? 'bg-linear-to-r from-accent-magenta to-accent-magenta/80 text-foreground shadow-lg shadow-accent-magenta/25'
                  : 'text-foreground/60 hover:text-foreground'
              }`}
            >
              <CyberCoinCurrency size={18} />
              <CyberGlobeIcon size={18} />
              EE. UU. / Europa (USD)
            </button>
          </motion.div>
        </div>

        {/* Tarjetas de planes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-10">
          {PRICING_PLANS.map((plan, index) => (
            <PricingCard key={plan.tKey} plan={plan} index={index} tier={tier} />
          ))}
        </div>

        {/* Bloque Horizontal de Infraestructura Linux POS & Nodos Locales (Cero repetición de cards) */}
        <div className="max-w-5xl mx-auto mb-12 rounded-2xl border border-border bg-card text-foreground p-6 sm:p-8 font-mono shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                <span>{t('pricing.linux_banner_badge')}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-outfit font-black text-foreground font-sans">
                {t('pricing.linux_banner_title')}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans leading-relaxed">
                {t('pricing.linux_banner_desc')}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0 border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-6">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground block">
                  {t('pricing.setup_label')}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-outfit font-black text-emerald-700 dark:text-emerald-400">
                    {tier === 'ARS_PYME'
                      ? UNIFIED_PRICING['linux-pos'].setup.ARS_PYME
                      : tier === 'USD_AR'
                        ? UNIFIED_PRICING['linux-pos'].setup.USD_AR
                        : UNIFIED_PRICING['linux-pos'].setup.USD_INTL}
                  </span>
                  {tier === 'USD_AR' && (
                    <span className="text-xs text-muted-foreground line-through">
                      {UNIFIED_PRICING['linux-pos'].setup.USD_INTL}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <HudButton
                  label={t('pricing.linux_banner_cta_quote')}
                  href={`/cotizador?type=linux-pos&currency=${currency}`}
                  variant="primary"
                  size="sm"
                />
                <HudButton
                  label={t('pricing.linux_banner_cta_specs')}
                  href="/linux"
                  variant="secondary"
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Aclaración Mantenimiento Opcional */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs md:text-sm font-semibold shadow-lg shadow-emerald-500/5">
            <CyberCheckMark size={18} />
            <span>{t('pricing.opcional_nota')}</span>
          </div>
        </div>

        {/* Sección de la Calculadora de ROI */}
        <div className="border-t border-border pt-20">
          <ROICalculator currency={currency} />
        </div>
      </div>
    </section>
  )
}

export default Pricing
