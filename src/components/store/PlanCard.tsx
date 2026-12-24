/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import React, { useRef, useState, useEffect } from 'react'
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Layers, type LucideIcon } from 'lucide-react'
import {
  CyberRealPropertyShield,
  CyberMetricLightning,
  CyberSparkleIcon,
} from '@/components/ui/MagnificentIcons'
import { useTranslation } from 'react-i18next'
import { storeAudio } from '../../core/utils/storeAudio'
import HudButton from '@/components/HudButton'
import { createRevealTransition, MOTION } from '@/lib/motion'

function getPlanAccent(planId: string) {
  if (planId === 'mantenimiento-avanzado') {
    return {
      rgb: '139, 92, 246',
      badgeClass: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/30',
      iconClass: 'text-violet-600 dark:text-violet-400',
    }
  }
  if (planId === 'mantenimiento-premium') {
    return {
      rgb: '217, 70, 239',
      badgeClass: 'bg-fuchsia-500/12 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30',
      iconClass: 'text-fuchsia-600 dark:text-fuchsia-400',
    }
  }
  return {
    rgb: '6, 182, 212',
    badgeClass: 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
    iconClass: 'text-cyan-600 dark:text-cyan-400',
  }
}

export interface PlanData {
  id: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string; size?: number }> | LucideIcon
  color: string
  shadow: string
  border: string
  features: string[]
  popular: boolean
  price: string
  priceUSD: string
  rawPriceARS: number
  rawPriceUSD: number
  period: string
}

interface PlanCardProps {
  plan: PlanData
  index: number
  currency: 'ARS' | 'USD'
  isAnnual: boolean
  onSelect: (plan: PlanData) => void
}

export default function PlanCard({ plan, index, currency, isAnnual, onSelect }: PlanCardProps) {
  const { t } = useTranslation()
  const cardRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const isListInView = useInView(listRef, { once: true, amount: 0.15 })
  const [isButtonHovered, setIsButtonHovered] = useState(false)
  const accent = getPlanAccent(plan.id)

  // Spotlight pointer coordinates (sin tilt 3D para mantener texto 100% nítido)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const springConfig = { damping: 28, stiffness: 210 }
  const glareX = useSpring(useTransform(x, [-0.5, 0.5], [0, 100]), springConfig)
  const glareY = useSpring(useTransform(y, [-0.5, 0.5], [0, 100]), springConfig)

  // guardrail-ok(useEffect): sync animated price display with props
  useEffect(() => {
    if (isButtonHovered) {
      x.set(0)
      y.set(0)
    }
  }, [isButtonHovered, x, y])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || isButtonHovered) return
    const rect = cardRef.current.getBoundingClientRect()
    const mouseX = (e.clientX - rect.left) / rect.width - 0.5
    const mouseY = (e.clientY - rect.top) / rect.height - 0.5
    x.set(mouseX)
    y.set(mouseY)
  }

  const handleMouseEnter = () => {
    storeAudio.playHover()
  }

  const handleMouseLeave = () => {
    setIsButtonHovered(false)
    x.set(0)
    y.set(0)
  }

  // Price calculations
  const rawMonthly = currency === 'ARS' ? plan.rawPriceARS : plan.rawPriceUSD
  const discountedMonthly = isAnnual ? Math.round(rawMonthly * 0.8) : rawMonthly
  const formattedPrice =
    currency === 'ARS'
      ? '$' + discountedMonthly.toLocaleString('es-AR').replace(/,/g, '.')
      : '$' + discountedMonthly

  const savingsARS = (plan.rawPriceARS * 12 * 0.2).toLocaleString('es-AR').replace(/,/g, '.')
  const savingsUSD = (plan.rawPriceUSD * 12 * 0.2).toFixed(0)

  return (
    <motion.div
      initial={{ opacity: 0, y: MOTION.reveal.y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOTION.reveal.viewport}
      transition={createRevealTransition(index * 0.08)}
      className="relative w-full group pt-6"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        animate={{
          y: isButtonHovered ? -6 : 0,
        }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative transition-shadow duration-300"
      >
        {/* Glow de fondo calibrado y nítido */}
        <div
          className={`absolute -inset-2 rounded-2xl blur-xl -z-10 pointer-events-none transition-all duration-300 ${
            plan.popular
              ? isButtonHovered
                ? 'bg-linear-to-r from-cyan-400/30 via-purple-500/40 to-pink-500/30 opacity-100'
                : 'bg-linear-to-r from-cyan-500/20 via-purple-500/25 to-pink-500/20 opacity-80'
              : isButtonHovered
                ? 'bg-cyan-500/20 dark:bg-accent-cyan/20 opacity-80'
                : 'bg-cyan-500/5 dark:bg-accent-cyan/10 opacity-30'
          }`}
        />

        {/* Badge "Más Elegido" con acabado sobrio */}
        {plan.popular && (
          <div className="absolute -top-4 left-0 right-0 flex justify-center z-30 pointer-events-none">
            <div className="relative">
              <div className="relative bg-linear-to-r from-cyan-600 via-purple-600 to-pink-600 text-white text-[11px] font-bold px-4 py-1 rounded-full shadow-md border border-white/30 tracking-wider uppercase flex items-center gap-1.5">
                <CyberSparkleIcon size={13} className="text-yellow-300" />
                <span>{t('store.mas_elegido')}</span>
              </div>
            </div>
          </div>
        )}

        {/* Tarjeta Principal Adaptativa con Alto Contraste */}
        <div
          className={`relative rounded-2xl bg-white dark:bg-[#0c0e1a] border p-6 sm:p-8 flex flex-col text-left transition-all duration-300 shadow-xl overflow-hidden ${
            isButtonHovered
              ? plan.popular
                ? 'border-purple-400 ring-1 ring-purple-400/50 shadow-purple-500/10'
                : 'border-cyan-400 ring-1 ring-cyan-400/50 shadow-cyan-500/10'
              : plan.popular
                ? 'border-purple-500/50 ring-1 ring-purple-500/20'
                : 'border-slate-200/90 dark:border-white/10 hover:border-accent-cyan/50'
          }`}
        >
          {/* Reflejo Especular Holográfico Interactivo (debajo del texto, sin velo difuso) */}
          <motion.div
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
            style={{
              background: useTransform(
                [glareX, glareY],
                ([gx, gy]) =>
                  `radial-gradient(circle 350px at ${gx}% ${gy}%, rgba(255,255,255,0.09), transparent 70%)`
              ),
            }}
          />

          {/* Borde animado de plasma en el plan popular */}
          {plan.popular && (
            <div className="absolute top-0 inset-x-0 h-1.5 bg-linear-to-r from-cyan-400 via-purple-500 to-pink-500">
              <motion.div
                className="w-full h-full bg-white/60"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
              />
            </div>
          )}

          {/* Encabezado con Icono */}
          <div className="flex items-start justify-between mb-5 relative z-20">
            <div className="w-12 h-12 rounded-xl bg-linear-to-br p-0.5 shadow-sm">
              <div
                className={`w-full h-full bg-linear-to-br ${plan.color} rounded-[10px] flex items-center justify-center shadow-inner`}
              >
                <plan.icon className="w-6 h-6 text-white" />
              </div>
            </div>

            {/* Badge de Garantía en la esquina */}
            <div className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-muted-foreground">
              <CyberRealPropertyShield size={14} />
              <span>{t('store.sla_activo')}</span>
            </div>
          </div>

          {/* Título y Descripción */}
          <div className="relative z-20 mb-6">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">
              {plan.title}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm h-11 leading-relaxed font-medium">
              {plan.description}
            </p>
          </div>

          {/* Caja de Precio Dinámica */}
          <div className="relative z-20 mb-6 p-4 rounded-xl bg-muted/40 border border-border shadow-xs">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-3xl sm:text-4xl xl:text-[2.45rem] font-black text-slate-900 dark:text-white font-montserrat tracking-tight tabular-nums">
                {formattedPrice}
              </span>
              <span className="text-cyan-700 dark:text-cyan-400 font-extrabold text-xs sm:text-sm whitespace-nowrap">
                {currency}
                {t('store.period_month')}
              </span>
            </div>

            {isAnnual ? (
              <div className="mt-2 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <CyberMetricLightning size={14} />
                  {t('store.ahorras_anual', {
                    amount: currency === 'ARS' ? `$${savingsARS}` : `$${savingsUSD}`,
                  })}
                </span>
                <span className="text-[11px] text-muted-foreground line-through font-mono">
                  {currency === 'ARS' ? plan.price : plan.priceUSD}
                </span>
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground mt-1 font-mono">
                {t('store.facturacion_sin_compromiso')}
              </p>
            )}
          </div>

          {/* Lista de Prestaciones con Tilde SVG Auto-Dibujable y Herencia de Plan */}
          <div
            className="relative z-20 flex-1 mb-8"
            style={{ ['--plan-accent-rgb' as string]: accent.rgb }}
          >
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-muted-foreground mb-3.5">
              {t('store.incluye_plan')}
            </p>
            <ul ref={listRef} data-ticked={isListInView ? 'true' : 'false'} className="space-y-1.5">
              {plan.features.map((feature, i) => {
                const isInherited = i === 0 && plan.id !== 'mantenimiento-basico'
                if (isInherited) {
                  return (
                    <li
                      key={`${plan.id}-feat-${i}`}
                      className="fx-plan-inherit-pill mb-2.5 flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Layers
                          className={`w-4 h-4 shrink-0 ${accent.iconClass}`}
                          aria-hidden="true"
                        />
                        <span className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                          {feature}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${accent.badgeClass}`}
                      >
                        + BASE
                      </span>
                    </li>
                  )
                }

                return (
                  <li
                    key={`${plan.id}-feat-${i}`}
                    style={{ ['--feat-idx' as string]: i }}
                    className="fx-plan-option flex items-start gap-3 rounded-xl px-2.5 py-2"
                  >
                    <span className="fx-plan-tick mt-0.5" aria-hidden="true">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                        <path
                          className="fx-plan-tick-path"
                          d="M3.5 8.5L6.5 11.5L12.5 5"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="text-sm text-slate-800 dark:text-slate-200 font-medium leading-snug">
                      {feature}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Botón de Suscripción HUD Cyber */}
          <div className="relative z-30 mt-auto pt-2">
            <HudButton
              label={t('store.suscribirme')}
              variant={plan.popular ? 'primary' : 'secondary'}
              size="lg"
              className="w-full justify-center"
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
              onClick={() => {
                storeAudio.playSelect()
                onSelect(plan)
              }}
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
