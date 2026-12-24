/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Hero inspirado 100% en Optimus (v0 template LHv4frpA7Us)
 *
 * - Fondo pulcro off-white / obsidiana con viñeta suave
 * - Tipografía display monumental ("La plataforma para escalar") con barra de resalte
 * - Esfera 3D de glifos ocupando el 50% derecho de la pantalla con destellos reactivos
 * - Marquee ticker infinito en la base del Hero
 * - Consola interactiva de código con typewriter blur por carácter
 * - Sección de Capacidades con soporte dual: Cards Cyber Clásicas (Producción) + Master Cards V2 (?showcase=v2)
 */
'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import HudButton from '@/components/HudButton'
import {
  CyberMetricLightning,
  CyberMetricShield,
  CyberMetricProcessor,
} from '@/components/ui/MagnificentIcons'

import HeroProductShowcase from './HeroProductShowcase'
import InteractiveFeatureShowcase from '@/components/landing/InteractiveFeatureShowcase'
import ConvergentTypewriterSubtitle from './ConvergentTypewriterSubtitle'
import { trackEvent } from '@/core/analytics/trackEvent'

const ROTATING_WORDS = ['escalar', 'vender 24/7', 'automatizar', 'innovar']

const TICKER_BASE = [
  {
    value: '$0/mes',
    labelKey: 'hero.ticker.0.label',
    label: 'costo fijo inicial en nube',
    tagKey: 'hero.ticker.0.tag',
    tag: 'ARRANCÁS LIVIANO',
  },
  {
    value: '< 1s',
    labelKey: 'hero.ticker.1.label',
    label: 'velocidad de carga móvil',
    tagKey: 'hero.ticker.1.tag',
    tag: 'EXPERIENCIA FLUIDA',
  },
  {
    value: '0%',
    labelKey: 'hero.ticker.2.label',
    label: 'comisión nuestra por venta',
    tagKey: 'hero.ticker.2.tag',
    tag: 'MP · CBU · WHATSAPP',
  },
  {
    value: '100%',
    labelKey: 'hero.ticker.3.label',
    label: 'código propio y portable',
    tagKey: 'hero.ticker.3.tag',
    tag: 'ESCALA SIN REESCRIBIR',
  },
  {
    value: '24/7',
    labelKey: 'hero.ticker.4.label',
    label: 'panel autogestionable',
    tagKey: 'hero.ticker.4.tag',
    tag: 'AUTONOMÍA REAL',
  },
  {
    value: '7 a 15',
    labelKey: 'hero.ticker.5.label',
    label: 'días de puesta en marcha',
    tagKey: 'hero.ticker.5.tag',
    tag: 'ACOMPAÑAMIENTO DIRECTO',
  },
]

export const OptimusScaleHero: React.FC = () => {
  const { t } = useTranslation()
  const [wordIndex, setWordIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()
  const auraRef = useRef<HTMLDivElement>(null)
  const heroRectRef = useRef<{ left: number; top: number } | null>(null)

  const safeT = (key: string, fallback: string): string => {
    const res = t(key, fallback)
    if (!res || res === key || res.startsWith('hero.')) {
      return fallback
    }
    return res
  }

  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  // Aura interactiva de fondo
  const auraIntensity = useTransform(scrollYProgress, [0, 0.5], [0.6, 0.15])

  const rotatingWords = useMemo(() => {
    const list = t('hero.palabras_rotativas', { returnObjects: true })
    if (Array.isArray(list) && list.length > 0) return list as string[]
    return ROTATING_WORDS
  }, [t])

  const tickerItems = useMemo(
    () =>
      TICKER_BASE.map((it, i) => ({
        ...it,
        value: t(`hero.ticker.${i}.value`, it.value),
        label: t(it.labelKey, it.label),
        tag: t(it.tagKey, it.tag),
      })),
    [t]
  )

  // guardrail-ok(useEffect): setInterval para rotar palabras animadas — suscripción DOM externa
  useEffect(() => {
    if (shouldReduceMotion) return
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % rotatingWords.length)
    }, 3200)
    return () => clearInterval(interval)
  }, [rotatingWords.length, shouldReduceMotion])

  const handleHeroMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    heroRectRef.current = { left: rect.left, top: rect.top }
  }

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !auraRef.current) return
    if (!heroRectRef.current) {
      const rect = e.currentTarget.getBoundingClientRect()
      heroRectRef.current = { left: rect.left, top: rect.top }
    }
    auraRef.current.style.setProperty(
      '--hero-mx',
      `${(e.clientX - heroRectRef.current.left).toFixed(1)}px`
    )
    auraRef.current.style.setProperty(
      '--hero-my',
      `${(e.clientY - heroRectRef.current.top).toFixed(1)}px`
    )
  }

  const handleHeroMouseLeave = () => {
    heroRectRef.current = null
  }

  return (
    <div className="relative z-10 w-full bg-transparent text-foreground transition-colors duration-300">
      {/* ========================================================
          1. HERO PRINCIPAL (ESTRUCTURA ALINEADA CON EL NAVBAR)
         ======================================================== */}
      <section
        id="hero"
        ref={heroRef}
        aria-label="Hero principal"
        onMouseEnter={handleHeroMouseEnter}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative min-h-[calc(100vh-68px)] flex flex-col justify-between pt-24 sm:pt-28 pb-24 overflow-hidden"
      >
        {/* Aura radial interactiva suave con decaimiento lumínico en scroll y máscara vertical sin cortes */}
        <motion.div
          ref={auraRef}
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            opacity: auraIntensity,
            background:
              'radial-gradient(650px circle at var(--hero-mx, -1000px) var(--hero-my, -1000px), rgba(6, 182, 212, 0.05), transparent 70%)',
            maskImage: 'linear-gradient(to bottom, black 0%, black 75%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 75%, transparent 100%)',
          }}
        />

        {/* CONTENEDOR PRINCIPAL DEL HERO */}
        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12 flex-1 flex flex-col justify-center my-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center w-full my-auto">
            {/* COLUMNA IZQUIERDA: CONTENIDO EDITORIAL */}
            <div className="lg:col-span-6 min-w-0 flex flex-col items-start text-left z-20">
              {/* Eyebrow arquitectónico sobrio con hairline especular + sello de origen */}
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[6px] border border-slate-900/[0.1] dark:border-white/[0.11] bg-slate-950/[0.03] dark:bg-white/[0.04] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] select-none">
                <span
                  aria-hidden="true"
                  className="w-[2.5px] h-3 rounded-[1px] bg-emerald-500 dark:bg-emerald-400 shrink-0"
                />
                <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300 font-medium">
                  {t('hero.eyebrow_plataforma') ||
                    'ESTUDIO DE DESARROLLO WEB // ATENCIÓN DIRECTA CON EXEQUIEL'}
                </span>
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-slate-900/12 dark:bg-white/15 shrink-0"
                />
                <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] text-slate-950 dark:text-white tabular-nums">
                  2025
                </span>
              </div>

              {/* Título H1 */}
              <h1 className="mt-6 text-4xl sm:text-5xl xl:text-[3.55rem] font-display font-semibold tracking-[-0.025em] leading-[1.06] text-foreground">
                <span className="sr-only">{t('hero.optimus_brand')} </span>
                <span className="block">
                  {safeT('hero.titulo_prefijo', 'Páginas web y sistemas a medida')}
                </span>

                <span className="mt-1.5 inline-flex items-center gap-2 sm:gap-3 flex-wrap">
                  <span className="font-normal text-muted-foreground">
                    {safeT('hero.titulo_sufijo', 'para')}
                  </span>
                  <span className="relative inline-block overflow-hidden py-0.5">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={rotatingWords[wordIndex]}
                        initial={{ y: 6 }}
                        animate={{ y: 0 }}
                        exit={{ y: -6 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="inline-block"
                      >
                        <span className="inline-block bg-linear-to-r from-cyan-700 via-emerald-700 to-cyan-700 dark:from-cyan-300 dark:via-emerald-300 dark:to-cyan-300 bg-clip-text text-transparent font-semibold">
                          {rotatingWords[wordIndex]}
                        </span>
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </span>
              </h1>

              {/* Bajada con typewriter */}
              <ConvergentTypewriterSubtitle className="mt-5 text-base sm:text-lg text-muted-foreground dark:text-muted-foreground max-w-[54ch] leading-relaxed" />

              {/* CTA principal */}
              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 w-full sm:w-auto max-w-full">
                <HudButton
                  label={safeT('hero.cta_casos', 'Ver Portafolio en Vivo')}
                  href="/portafolio"
                  variant="primary"
                  size="lg"
                  onClick={() =>
                    trackEvent('hero_cta_portfolio_clicked', { source: 'optimus_hero' })
                  }
                  className="w-full sm:w-auto max-w-full"
                />
              </div>
            </div>

            {/* COLUMNA DERECHA: CINEMA DISPLAY */}
            <div className="lg:col-span-6 min-w-0 w-full flex items-center justify-center z-10 mt-4 lg:mt-0">
              <HeroProductShowcase className="w-full max-w-2xl" />
            </div>
          </div>
        </div>

        {/* MÉTRICAS DE PIE DE HERO (Banda de especificación limpia) */}
        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12 mt-10 sm:mt-14">
          <div className="fx-sheen-card fx-inner-highlight grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/65 dark:bg-white/[0.02] backdrop-blur-md px-5 py-4 md:px-6 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.06)]">
            <div className="flex items-center gap-3 md:px-6 first:md:pl-0">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <CyberMetricLightning
                  size={16}
                  className="text-cyan-600 dark:text-cyan-400 shrink-0"
                />
              </div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-sm font-semibold text-foreground">
                  {safeT('hero.metric_velocidad', 'Inicio $0/mes en nube')}
                </span>
                <span className="text-xs text-muted-foreground">
                  {safeT('hero.metric_velocidad_sub', 'Profesional sin abonos fijos')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 md:px-6 md:border-l md:border-slate-200/70 dark:md:border-white/[0.07]">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <CyberMetricShield
                  size={16}
                  className="text-emerald-600 dark:text-emerald-400 shrink-0"
                />
              </div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-sm font-semibold text-foreground">
                  {safeT('hero.metric_tuyo', 'Escala sin reescribir')}
                </span>
                <span className="text-xs text-muted-foreground">
                  {safeT('hero.metric_tuyo_sub', 'La misma base crece con vos')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 md:px-6 md:border-l md:border-slate-200/70 dark:md:border-white/[0.07]">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <CyberMetricProcessor
                  size={16}
                  className="text-cyan-600 dark:text-cyan-400 shrink-0"
                />
              </div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-sm font-semibold text-foreground">
                  {safeT('hero.metric_autonomo', 'Autonomía real')}
                </span>
                <span className="text-xs text-muted-foreground">
                  {safeT('hero.metric_autonomo_sub', 'Panel propio · Código 100% tuyo')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* TICKER / MARQUEE DE MÉTRICAS */}
        <div
          className="relative z-10 w-full mt-8 sm:mt-10 py-3.5 border-y border-slate-200/50 dark:border-white/[0.05] overflow-hidden bg-slate-100/25 dark:bg-white/[0.01] backdrop-blur-xs select-none"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
          }}
        >
          <div className="flex w-max animate-marquee gap-10 sm:gap-14 items-center">
            {[...tickerItems, ...tickerItems].map((item, idx) => (
              <div
                key={'ticker-' + item.label + '-' + idx}
                className="flex items-center gap-2.5 shrink-0"
              >
                <span className="text-xl sm:text-2xl font-semibold text-foreground tracking-[-0.03em] tabular-nums">
                  {item.value}
                </span>
                <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  {item.label}{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    {item.tag}
                  </strong>
                </span>
                <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-white/20 ml-3 sm:ml-5" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          3. SUPER CARD INTERACTIVA UNIFICADA (PASO A PASO Y SISTEMAS EN VIVO)
         ======================================================== */}
      <InteractiveFeatureShowcase />

      {/* ESTILOS CSS PARA EL MARQUEE TICKER INFINITO */}
      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee {
          animation: marquee 32s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  )
}

export default OptimusScaleHero
