/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Face V2: Cloud Utility Enterprise — 7 idiomas (es, en, pt-BR, de, fr, ar, zh-CN),
 * barra de comandos sin links redundantes, horario real de oficina en Argentina (Lun–Vie 08:00–18:00 ART),
 * y resumen técnico copiable en 1 clic.
 */
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Info,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react'
import i18n, { syncHtmlLangAttributes } from '@/core/i18n/config'
import { detectClientLanguage, persistLanguagePreference } from '@/core/i18n/languageDetector'
import {
  formatTierSetup,
  type PricingTier,
  type ServiceRateCard,
  UNIFIED_PRICING,
} from '@/shared/pricing-catalog'
import { FaceReturnDock } from '@/shared/FaceReturnDock'
import {
  KineticNumber,
  KineticStage,
  MaskReveal,
  StretchyPillTabs,
  useKineticStagger,
} from '@/shared/kineticMotion'
import { DevRackStoryAnimation } from './DevRackStoryAnimation'
import { BorderBeam, DecodeText, Magnetic } from '@/components/fx'
import {
  readStoredPricingTier,
  writeStoredPricingTier,
  resolveMarketPricingTier,
} from '@/shared/pricing-preference'
import { readStoredV2PlanId, writeStoredV2PlanId } from '@/shared/v2-plan-preference'
import { CountryFlag } from '@/shared/ui/CountryFlag'
import { getWhatsAppUrl } from '@/core/utils/whatsappUtils'
import YearEndOffer from '@/components/Pricing/YearEndOffer'
import { useYearEndOffer } from '@/shared/use-year-end-offer'
import { describeOffer, type PaymentCount } from '@/shared/year-end-offer'
import ErrorBoundary from '@/components/layout/ErrorBoundary'
import V2BackToTopButton from './V2BackToTopButton'
import {
  getArgentinaDeskStatus,
  normalizeV2Lang,
  V2_COPY,
  V2_LANGUAGES,
  type ArtDeskStatus,
  type V2Lang,
} from './v2-i18n'

type CellState = 'checking' | 'ok'

interface ServicePlanBase {
  id: Exclude<ServiceRateCard['id'], 'linux-lan-server'>
  code: string
  recommended: boolean
  isLinuxSpecial?: boolean
  whatsappText: string
  checks: {
    sslEdge: string
    seoSchema: string
    whatsappFunnel: string
    payments: string
    adminPanel: string
    sourceCode: string
    latency: string
  }
}

const SERVICE_PLANS: readonly ServicePlanBase[] = [
  {
    id: 'landing-express',
    code: UNIFIED_PRICING['landing-express'].code,
    recommended: false,
    whatsappText: 'Hola Exequiel, quiero activar Landing Express.',
    checks: {
      sslEdge: 'HTTPS TLS 1.3',
      seoSchema: 'Google Maps + Meta',
      whatsappFunnel: 'Botón 1-Clic',
      payments: 'Link de Pago',
      adminPanel: 'Opcional',
      sourceCode: '100% Propio',
      latency: '18 ms',
    },
  },
  {
    id: 'tienda-turnos',
    code: UNIFIED_PRICING['tienda-turnos'].code,
    recommended: true,
    whatsappText: 'Hola Exequiel, quiero activar el plan recomendado Catálogo / Turnos.',
    checks: {
      sslEdge: 'HTTPS + Edge CDN',
      seoSchema: 'Schema.org JSON-LD',
      whatsappFunnel: 'Pedidos + Alertas',
      payments: 'MP / PayPal / Stripe',
      adminPanel: 'Panel PostgreSQL',
      sourceCode: '100% Propio',
      latency: '14 ms',
    },
  },
  {
    id: 'saas-medida',
    code: UNIFIED_PRICING['saas-medida'].code,
    recommended: false,
    whatsappText: 'Hola Exequiel, quiero cotizar un Sistema SaaS a medida.',
    checks: {
      sslEdge: 'Multi-Región + WAF',
      seoSchema: 'SSR + Sitemap',
      whatsappFunnel: 'CRM + Webhooks',
      payments: 'Suscripciones',
      adminPanel: 'RBAC Multi-User',
      sourceCode: '100% Propio',
      latency: '12 ms',
    },
  },
  {
    id: 'automatizacion-ia',
    code: UNIFIED_PRICING['automatizacion-ia'].code,
    recommended: false,
    whatsappText: 'Hola Exequiel, quiero activar Automatización IA / Bots.',
    checks: {
      sslEdge: 'API Privada',
      seoSchema: 'N/A (Backend)',
      whatsappFunnel: 'Bot 24/7 + Leads',
      payments: 'Webhooks Auto',
      adminPanel: 'Logs & Métricas',
      sourceCode: '100% Propio',
      latency: '21 ms',
    },
  },
  {
    id: 'linux-pos',
    code: UNIFIED_PRICING['linux-pos'].code,
    recommended: false,
    isLinuxSpecial: true,
    whatsappText: 'Hola Exequiel, quiero probar/activar Terminales Linux POS (4.5s boot).',
    checks: {
      sslEdge: 'LAN + Offline-First',
      seoSchema: 'Boot 4.5s · 480MB',
      whatsappFunnel: 'Tickets ESC/POS',
      payments: 'QR / Tarjetas / Efect.',
      adminPanel: 'PostgreSQL Local',
      sourceCode: '$0 Licencias OS',
      latency: '0.4 ms (LAN)',
    },
  },
] as const

const MATRIX_ROW_KEYS: readonly (keyof ServicePlanBase['checks'])[] = [
  'sslEdge',
  'seoSchema',
  'whatsappFunnel',
  'payments',
  'adminPanel',
  'sourceCode',
  'latency',
] as const

function ExeBrandLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 535 200"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M 20 0 L 157.5 0 L 126 42 L 62 42 L 62 79 L 115 79 L 115 121 L 62 121 L 62 158 L 126 158 L 157.5 200 L 20 200 Z"
        fill="currentColor"
      />
      <path
        d="M 170 0 L 212 0 L 250 64.4 L 288 0 L 330 0 L 271 100 L 330 200 L 288 200 L 250 135.6 L 212 200 L 170 200 L 229 100 Z"
        fill="currentColor"
      />
      <path
        d="M 480 0 L 342.5 0 L 374 42 L 438 42 L 438 79 L 385 79 L 385 121 L 438 121 L 438 158 L 374 158 L 342.5 200 L 480 200 Z"
        fill="currentColor"
      />
      <rect x="493" y="165" width="35" height="35" fill="#047857" rx="3" />
    </svg>
  )
}

export default function V2CloudUtilityApp() {
  const [lang, setLang] = useState<V2Lang>('es')
  const [tier, setTier] = useState<PricingTier>('ARS_PYME')
  const [payments, setPayments] = useState<PaymentCount>(3)
  const isOfferActive = useYearEndOffer()
  const [selectedId, setSelectedId] = useState<string>('tienda-turnos')
  const [cellState, setCellState] = useState<CellState>('checking')
  const [deskStatus, setDeskStatus] = useState<ArtDeskStatus | null>(null)
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null)
  const [checkRunId, setCheckRunId] = useState(0)
  const [briefCopied, setBriefCopied] = useState(false)
  const [focusPulseKey, setFocusPulseKey] = useState(0)
  const [langMenuOpen, setLangMenuOpen] = useState(false)

  const matrixSectionRef = useRef<HTMLElement | null>(null)
  const briefBarRef = useRef<HTMLDivElement | null>(null)
  const matrixHeaderRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const langMenuRef = useRef<HTMLDivElement | null>(null)

  const focusMatrixColumn = useCallback((planId: string, scrollToMatrix: boolean) => {
    setSelectedId(planId)
    writeStoredV2PlanId(planId as ServiceRateCard['id'])
    setFocusPulseKey((k) => k + 1)

    if (typeof window === 'undefined') return
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    window.requestAnimationFrame(() => {
      if (scrollToMatrix) {
        const headerBtn = matrixHeaderRefs.current[planId]
        const briefEl = briefBarRef.current
        const matrixEl = matrixSectionRef.current

        if (headerBtn) {
          headerBtn.focus({ preventScroll: true })
          if (window.innerWidth < 1024 && typeof headerBtn.scrollIntoView === 'function') {
            headerBtn.scrollIntoView({
              behavior: prefersReduced ? 'auto' : 'smooth',
              block: 'nearest',
              inline: 'center',
            })
          }
        }

        // Solo desplazar suavemente si la barra resumen o el encabezado de la matriz quedan cortados fuera de vista
        const anchorEl = briefEl ?? matrixEl
        if (anchorEl && typeof anchorEl.scrollIntoView === 'function') {
          const rect = anchorEl.getBoundingClientRect()
          const headerSafeOffset = window.innerWidth < 640 ? 106 : 72
          const matrixTop = matrixEl?.getBoundingClientRect().top ?? rect.bottom
          const isCutOff = rect.top < headerSafeOffset || matrixTop > window.innerHeight - 140
          if (isCutOff) {
            anchorEl.scrollIntoView({
              behavior: prefersReduced ? 'auto' : 'smooth',
              block: 'start',
            })
          }
        }
      } else {
        const briefEl = briefBarRef.current
        if (briefEl && typeof briefEl.scrollIntoView === 'function') {
          const rect = briefEl.getBoundingClientRect()
          const headerSafeOffset = window.innerWidth < 640 ? 106 : 72
          if (rect.top < headerSafeOffset || rect.bottom > window.innerHeight - 24) {
            briefEl.scrollIntoView({
              behavior: prefersReduced ? 'auto' : 'smooth',
              block: 'nearest',
            })
          }
        }
      }
    })
  }, [])

  // guardrail-ok(useEffect): autodetección de idioma tras hidratación SSR sin mismatch
  useEffect(() => {
    try {
      const { lang: detected } = detectClientLanguage()
      const resolved = normalizeV2Lang(detected)
      setLang(resolved)
      syncHtmlLangAttributes(resolved)
      if (i18n.language !== resolved) {
        void i18n.changeLanguage(resolved)
      }
    } catch {
      setLang('es')
    }
  }, [])

  // guardrail-ok(useEffect): restaura la modalidad de precio elegida por el cliente tras recargar
  useEffect(() => {
    const storedTier = readStoredPricingTier()
    if (storedTier) setTier(resolveMarketPricingTier(storedTier))
  }, [])

  // guardrail-ok(useEffect): restaura el plan seleccionado sin forzar scroll al montar
  useEffect(() => {
    const storedPlanId = readStoredV2PlanId()
    if (storedPlanId) setSelectedId(storedPlanId)
  }, [])

  // guardrail-ok(useEffect): cierre del menú de idioma al hacer clic fuera o presionar Escape
  useEffect(() => {
    if (!langMenuOpen) return
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false)
      }
    }
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLangMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [langMenuOpen])

  const handleLanguageChange = (nextLang: V2Lang) => {
    setLang(nextLang)
    setLangMenuOpen(false)
    syncHtmlLangAttributes(nextLang)
    persistLanguagePreference(nextLang)
    void i18n.changeLanguage(nextLang)
  }

  const handleTierChange = (nextTier: PricingTier) => {
    setTier(nextTier)
    writeStoredPricingTier(nextTier)
  }

  const cardsStaggerRef = useKineticStagger(lang)

  const triggerMatrixSweepOnly = useCallback(() => {
    setCellState('checking')
    setCheckRunId((n) => n + 1)
    if (typeof window !== 'undefined') setDeskStatus(getArgentinaDeskStatus())
    const timer = window.setTimeout(() => {
      setCellState('ok')
    }, 380)
    return () => window.clearTimeout(timer)
  }, [])

  const runLiveMatrixCheck = useCallback(() => {
    const cleanup = triggerMatrixSweepOnly()

    if (typeof window !== 'undefined' && matrixSectionRef.current) {
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const rect = matrixSectionRef.current.getBoundingClientRect()
      if (
        (rect.top < 72 || rect.top > window.innerHeight - 160) &&
        typeof matrixSectionRef.current.scrollIntoView === 'function'
      ) {
        matrixSectionRef.current.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'start',
        })
      }
    }

    return cleanup
  }, [triggerMatrixSweepOnly])

  // guardrail-ok(useEffect): inicia verificación visual de celdas y garantiza foco superior limpio (y=0) al abrir /v2
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
    return triggerMatrixSweepOnly()
  }, [triggerMatrixSweepOnly])

  // guardrail-ok(useEffect): hidrata estado de mesa en cliente para evitar mismatch SSR/cliente (#418)
  useEffect(() => {
    setDeskStatus(getArgentinaDeskStatus())
    const interval = window.setInterval(() => {
      setDeskStatus(getArgentinaDeskStatus())
    }, 60_000)
    return () => window.clearInterval(interval)
  }, [])

  // guardrail-ok(useEffect): atajos de consola (teclas 1-5) acotados al foco de planes/matriz o Alt+1..5 (WCAG 2.1.4)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return
      }
      const insidePlanControls = Boolean(
        target &&
        (cardsStaggerRef.current?.contains(target) ||
          matrixSectionRef.current?.contains(target) ||
          briefBarRef.current?.contains(target))
      )
      if (!insidePlanControls && !event.altKey) return
      const digit = Number.parseInt(event.key, 10)
      if (digit >= 1 && digit <= SERVICE_PLANS.length) {
        const plan = SERVICE_PLANS[digit - 1]
        if (plan) {
          focusMatrixColumn(plan.id, false)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cardsStaggerRef, focusMatrixColumn])

  const copy = V2_COPY[lang]
  const activeLangOption = V2_LANGUAGES.find((item) => item.code === lang) ?? V2_LANGUAGES[0]!
  const selectedPlan = SERVICE_PLANS.find((col) => col.id === selectedId) ?? SERVICE_PLANS[1]!
  const selectedPlanCopy = copy.plans[selectedPlan.id] ?? copy.plans['tienda-turnos']!
  const formatPlanPrice = (plan: ServicePlanBase) => formatTierSetup(plan.id, tier).primary

  const getTierTag = (activeTier: PricingTier) =>
    activeTier === 'ARS_PYME'
      ? 'PyME Argentina ($ ARS)'
      : activeTier === 'USD_AR'
        ? 'Empresa Argentina (USD Bonificado -31%)'
        : 'Global / International (USD)'

  const whatsappUrl = (plan: ServicePlanBase) => {
    const formatted = formatTierSetup(plan.id, tier)
    const tierTag = getTierTag(tier)
    return getWhatsAppUrl(
      `${plan.whatsappText} [${tierTag}: ${formatted.primary}]${isOfferActive ? ` · ${describeOffer(plan.id, tier, payments)}` : ''}`
    )
  }

  const handleCopyBrief = async () => {
    const summary = [
      `ExePaginasWeb — Technical Brief (${selectedPlan.code})`,
      `Architect: Exequiel Echevarría (Software & Web Architect · Est. 2025 · 100% Owned Code)`,
      `Plan: ${selectedPlanCopy.name} | ${formatPlanPrice(selectedPlan)} (${getTierTag(tier)}) | ${selectedPlanCopy.deliveryTime}`,
      `Included: ${selectedPlanCopy.highlights.join(' · ')}`,
      `Desk Status: ${
        deskStatus
          ? `${deskStatus.isOpen ? 'OPEN' : 'BUSINESS DAYS ONLY (Mon-Fri 08:00-18:00 ART)'} (${deskStatus.artTimeFormatted})`
          : 'Mon-Fri 08:00-18:00 ART'
      }`,
      `Contact: https://exepaginasweb.com | exemetal@hotmail.com`,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(summary)
      setBriefCopied(true)
      window.setTimeout(() => setBriefCopied(false), 2000)
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <ErrorBoundary>
      <div
        data-face="v2"
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="min-h-screen bg-[#f6f7f9] text-[#0f172a] selection:bg-[#047857] selection:text-white"
      >
        <a
          href="#v2-main-content"
          className="sr-only fixed top-3 left-3 z-[60] rounded-md bg-[#047857] px-3.5 py-2 text-xs font-semibold text-white shadow-lg focus:not-sr-only focus:outline-2 focus:outline-offset-2 focus:outline-[#0f172a]"
        >
          Saltar al contenido principal
        </a>
        {/* 1. HEADER UTILITY BAR — CERO LINKS INÚTILES: Solo Marca, Reloj/Estado Real ART, Selector de 7 Idiomas, Cambiar Versión y CTA */}
        <header className="fixed top-0 left-0 z-50 w-full border-b border-[#e2e8f0] bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex h-[56px] w-[94vw] max-w-[1380px] items-center justify-between gap-2 sm:h-[58px] sm:w-[92vw]">
            {/* Izquierda: Logo oficial + Pill de estado horario real ART (sin salto de línea) */}
            <div className="flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3">
              <Link
                href="/v2"
                aria-label={`ExePaginasWeb — ${copy.brandSuffix}`}
                className="group flex shrink-0 items-center gap-2 whitespace-nowrap text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
              >
                <ExeBrandLogo className="h-5 w-auto text-[#0f172a] transition-transform duration-200 group-hover:scale-[1.03]" />
                <span className="hidden border-l border-[#e2e8f0] pl-2.5 text-[12.5px] font-semibold whitespace-nowrap text-[#475569] md:inline">
                  Páginas Web{' '}
                  <span className="font-normal text-[#047857]">· {copy.brandSuffix}</span>
                </span>
              </Link>

              <span
                className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] leading-none font-semibold whitespace-nowrap 2xl:inline-flex ${
                  deskStatus?.isOpen
                    ? 'border-[#047857]/25 bg-[#ecfdf5] text-[#047857]'
                    : deskStatus
                      ? 'border-[#b45309]/25 bg-[#fffbeb] text-[#b45309]'
                      : 'border-[#cbd5e1] bg-[#f8fafc] text-[#475569]'
                }`}
                title={copy.deskHoursRule}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    deskStatus?.isOpen
                      ? 'bg-[#047857]'
                      : deskStatus
                        ? 'bg-[#b45309]'
                        : 'bg-[#94a3b8]'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {deskStatus
                    ? deskStatus.isOpen
                      ? copy.deskOpenBadge
                      : copy.deskClosedBadge
                    : copy.deskHoursRule}
                </span>
                {deskStatus ? (
                  <span className="v2-mono-num opacity-85">· {deskStatus.artTimeFormatted}</span>
                ) : null}
              </span>
            </div>

            {/* Derecha: Selector 3 Niveles con Stretchy Pill GSAP (Desktop) + 7 Idiomas + CTA */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div className="hidden sm:inline-flex">
                <StretchyPillTabs
                  ariaLabel="Seleccionar modalidad de precio"
                  activeId={tier}
                  onSelect={(next) => handleTierChange(next)}
                  items={[
                    {
                      id: 'ARS_PYME' as const,
                      label: 'AR · PyME $',
                      title: 'Precios en Pesos para PyMEs y Emprendedores de Argentina',
                      pillBgClass: 'bg-[#047857]',
                    },
                    {
                      id: 'USD_INTL' as const,
                      label: 'Global USD',
                      title: 'International / Global USD Rate',
                      pillBgClass: 'bg-[#2563eb]',
                    },
                  ]}
                  containerClassName="inline-flex h-8 shrink-0 items-center rounded-md border border-[#e2e8f0] bg-[#f8fafc] p-0.5 text-[11px] font-bold gap-0.5"
                  buttonClassName="v2-mono-num inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded px-2.5 leading-none whitespace-nowrap"
                  inactiveButtonClassName="text-[#64748b] hover:text-[#0f172a] transition-colors"
                  defaultActiveTextClass="text-white"
                  radiusPx={5}
                />
              </div>

              <div ref={langMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  aria-label={`Seleccionar idioma: ${activeLangOption.short}`}
                  aria-expanded={langMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => setLangMenuOpen((open) => !open)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2.5 text-[11.5px] leading-none font-semibold whitespace-nowrap text-[#0f172a] transition-colors hover:border-[#cbd5e1] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#047857] sm:text-xs"
                >
                  <CountryFlag code={activeLangOption.code} size={16} />
                  <span>{activeLangOption.short}</span>
                  <ChevronDown
                    className={`h-3 w-3 shrink-0 text-[#64748b] transition-transform duration-150 ${
                      langMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {langMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Seleccionar idioma"
                    className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white p-1.5 shadow-xl"
                  >
                    <div className="mb-1 flex items-center justify-between border-b border-[#e2e8f0] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
                      <span>Idioma</span>
                      <span>7 locales</span>
                    </div>
                    {V2_LANGUAGES.map((item) => {
                      const isSelected = item.code === lang
                      return (
                        <button
                          key={item.code}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => handleLanguageChange(item.code)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs transition-colors ${
                            isSelected
                              ? 'bg-[#ecfdf5] font-semibold text-[#047857]'
                              : 'text-[#334155] hover:bg-[#f1f5f9] hover:text-[#0f172a]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <CountryFlag code={item.code} size={18} />
                            <span className="w-5 font-mono text-[10px] text-[#64748b]">
                              {item.short}
                            </span>
                            <span>{item.label}</span>
                          </span>
                          {isSelected && (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-[#047857]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <a
                href={whatsappUrl(selectedPlan)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md bg-[#047857] px-2.5 text-xs leading-none font-semibold whitespace-nowrap text-white transition-all duration-150 hover:-translate-y-[1px] hover:bg-[#065f46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] sm:px-3"
              >
                <span className="hidden md:inline">{copy.ctaActivate}</span>
                <span className="md:hidden">{copy.ctaShort}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Sub-barra Mobile (solo <sm): Selector 3 Niveles con Stretchy Pill GSAP */}
          <div className="border-t border-[#e2e8f0] bg-[#f8fafc] px-3 py-1.5 sm:hidden">
            <StretchyPillTabs
              ariaLabel="Seleccionar modalidad de precio móvil"
              activeId={tier}
              onSelect={(next) => handleTierChange(next)}
              items={[
                { id: 'ARS_PYME' as const, label: 'AR · PyME $', pillBgClass: 'bg-[#047857]' },
                { id: 'USD_INTL' as const, label: 'Global', pillBgClass: 'bg-[#2563eb]' },
              ]}
              containerClassName="mx-auto grid max-w-[460px] grid-cols-2 gap-1 rounded-md border border-[#e2e8f0] bg-white p-0.5 text-[11px] font-bold"
              buttonClassName="v2-mono-num inline-flex h-7 cursor-pointer items-center justify-center rounded px-1.5 leading-none whitespace-nowrap"
              inactiveButtonClassName="text-[#475569] hover:text-[#0f172a]"
              defaultActiveTextClass="text-white"
              radiusPx={5}
            />
          </div>
        </header>

        {/* 2. CONTENIDO PRINCIPAL — Proporción calibrada para que Hero + 5 Planes + Resumen entren enteros en el primer vistazo */}
        <main
          id="v2-main-content"
          tabIndex={-1}
          className="mx-auto w-[94vw] max-w-[1380px] pt-[110px] pb-[104px] focus:outline-none sm:w-[92vw] sm:pt-[68px] sm:pb-[112px]"
        >
          {/* Hero + Sello Permanente de Autoría Directa + Escena Panorámica PyME/Código/Deploy + CTAs */}
          <section className="v2-enter v2-blueprint-hero fx-hairline fx-inner-highlight relative mb-6 grid grid-cols-1 gap-5 rounded-2xl border border-[#e2e8f0] bg-white/95 p-5 shadow-sm sm:mb-7 sm:p-7 lg:grid-cols-12 lg:items-stretch lg:gap-8 lg:px-8">
            <BorderBeam color="#047857" durationSec={9} />
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="mb-2.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] leading-snug font-semibold sm:px-3 sm:text-[11.5px] ${
                      deskStatus?.isOpen
                        ? 'border-[#047857]/25 bg-[#ecfdf5] text-[#047857]'
                        : deskStatus
                          ? 'border-[#b45309]/30 bg-[#fffbeb] text-[#92400e]'
                          : 'border-[#cbd5e1] bg-[#f8fafc] text-[#475569]'
                    }`}
                    title={copy.deskHoursRule}
                  >
                    {deskStatus?.isOpen ? (
                      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10b981] opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#047857]" />
                      </span>
                    ) : deskStatus ? (
                      <Lock className="h-3 w-3 shrink-0 text-[#b45309]" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3 shrink-0 text-[#64748b]" aria-hidden="true" />
                    )}
                    <span>
                      {deskStatus ? (
                        <>
                          {deskStatus.isOpen ? copy.deskOpenBadge : copy.deskClosedBadge} ·{' '}
                          <span className="v2-mono-num whitespace-nowrap">
                            {deskStatus.artTimeFormatted}
                          </span>
                        </>
                      ) : (
                        copy.deskHoursRule
                      )}
                    </span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cbd5e1] bg-[#f8fafc] px-2.5 py-1 text-[10.5px] leading-snug font-semibold text-[#1e293b] sm:text-[11px]">
                    <ShieldCheck
                      className="h-3.5 w-3.5 shrink-0 text-[#047857]"
                      aria-hidden="true"
                    />
                    <DecodeText text={copy.architectBadge} />
                  </span>
                </div>

                <h1 className="v2-display max-w-[22ch] text-2xl leading-tight font-bold text-[#0f172a] sm:text-3xl lg:text-[38px]">
                  <MaskReveal triggerKey={lang}>{copy.heroTitle}</MaskReveal>
                </h1>
                <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-[#334155] sm:text-base">
                  {copy.heroSubtitle}
                </p>
              </div>

              <p
                className={`mt-2.5 text-[12px] font-medium sm:text-[12.5px] ${
                  deskStatus?.isOpen
                    ? 'text-[#047857]'
                    : deskStatus
                      ? 'text-[#92400e]'
                      : 'text-[#475569]'
                }`}
                aria-live="polite"
              >
                {deskStatus?.isOpen
                  ? copy.deskOpenNotice
                  : deskStatus
                    ? copy.deskClosedNotice
                    : copy.deskHoursRule}
              </p>
            </div>

            <div className="flex w-full flex-col justify-between gap-2.5 lg:col-span-7">
              <DevRackStoryAnimation lang={lang} />

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => runLiveMatrixCheck()}
                  className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#cbd5e1] bg-white px-4 py-2 text-[13px] font-semibold whitespace-nowrap text-[#334155] transition-all duration-150 hover:-translate-y-[1px] hover:border-[#94a3b8] hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] active:translate-y-0 sm:w-auto"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 shrink-0 text-[#047857] ${cellState === 'checking' ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{cellState === 'checking' ? copy.btnVerifying : copy.btnVerifyStatus}</span>
                </button>

                <Magnetic className="w-full sm:w-auto">
                  <a
                    href={whatsappUrl(selectedPlan)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-center text-[12.5px] font-semibold text-white shadow-xs transition-all duration-150 hover:-translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] active:translate-y-0 sm:w-auto sm:px-5 sm:text-[13px] ${
                      deskStatus?.isOpen === false
                        ? 'bg-[#0f172a] hover:bg-[#1e293b]'
                        : 'bg-[#047857] hover:bg-[#065f46]'
                    }`}
                  >
                    <span className="v2-mono-num">
                      {deskStatus?.isOpen === false
                        ? `${copy.btnReserveSlot} · ${selectedPlanCopy.name}`
                        : `${copy.btnRequestPrefix} ${selectedPlanCopy.name} (${formatPlanPrice(selectedPlan)})`}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
                  </a>
                </Magnetic>
              </div>
            </div>
          </section>

          {/* 3. CARDS INTERACTIVAS SINCRONIZADAS CON LA MATRIZ (Stagger GSAP + Count-Up) */}
          <section ref={cardsStaggerRef} aria-label="Service cards" className="mb-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {SERVICE_PLANS.map((plan, index) => {
                const planCopy = copy.plans[plan.id] ?? copy.plans['tienda-turnos']!
                const isSelected = plan.id === selectedPlan.id
                const isLinux = Boolean(plan.isLinuxSpecial)
                const formattedPrice = formatTierSetup(plan.id, tier)

                return (
                  <button
                    key={plan.id}
                    data-kinetic-item
                    ref={(el) => {
                      cardRefs.current[plan.id] = el
                    }}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => focusMatrixColumn(plan.id, true)}
                    className={`v2-hover-lift group relative flex min-h-[220px] cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-5 text-start transition-[transform,border-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      isLinux
                        ? isSelected
                          ? '-translate-y-1 border-[#d97706] bg-[#fffbeb] shadow-md ring-1 ring-[#d97706] focus-visible:outline-[#d97706]'
                          : 'border-[#fde68a] bg-white hover:border-[#d97706]/60 hover:shadow-md focus-visible:outline-[#d97706]'
                        : isSelected
                          ? '-translate-y-1 border-[#047857] bg-white shadow-[0_10px_25px_-10px_rgba(4,120,87,0.28)] ring-1 ring-[#047857] focus-visible:outline-[#047857]'
                          : 'border-[#e2e8f0] bg-white hover:border-[#94a3b8] hover:shadow-md focus-visible:outline-[#047857]'
                    }`}
                  >
                    {(isSelected || plan.recommended || isLinux) && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-0 right-0 left-0 h-[3px] ${
                          isLinux
                            ? 'v2-active-bar-amber'
                            : isSelected
                              ? 'v2-active-bar'
                              : 'bg-[#047857]/35'
                        }`}
                      />
                    )}

                    <div className="mb-3 flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className={`v2-mono-num inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px] leading-none font-semibold whitespace-nowrap transition-colors ${
                          isLinux
                            ? 'bg-[#f59e0b] text-[#0f172a]'
                            : isSelected
                              ? 'bg-[#047857] text-white'
                              : 'bg-[#f1f5f9] text-[#475569] group-hover:bg-[#e2e8f0]'
                        }`}
                      >
                        {isLinux && <Terminal className="h-3 w-3 shrink-0" aria-hidden="true" />}
                        {plan.code}
                      </span>

                      {isLinux ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#d97706]/25 bg-[#fef3c7] px-2 py-0.5 text-[9.5px] leading-none font-extrabold whitespace-nowrap text-[#92400e]">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#d97706]" />
                          {copy.linuxBadge}
                        </span>
                      ) : (
                        plan.recommended && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[10px] leading-none font-bold whitespace-nowrap text-[#047857]">
                            <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                            Top
                          </span>
                        )
                      )}
                    </div>

                    <div>
                      <h2
                        className={`v2-display text-[15.5px] font-bold transition-colors ${
                          isLinux
                            ? 'text-[#92400e] group-hover:text-[#78350f]'
                            : 'text-[#0f172a] group-hover:text-[#047857]'
                        }`}
                      >
                        {planCopy.name}
                      </h2>
                      <p className="mt-1 text-[12.5px] leading-snug text-[#334155]">
                        {planCopy.tagline}
                      </p>
                    </div>

                    <div
                      className={`mt-4 border-t pt-3 ${
                        isLinux ? 'border-[#fde68a]' : 'border-[#f1f5f9]'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                          <span className="v2-display v2-mono-num text-[15px] font-extrabold whitespace-nowrap text-[#0f172a]">
                            <KineticNumber formatted={formattedPrice.primary} />
                          </span>
                          {formattedPrice.strikeIntl && (
                            <span className="v2-mono-num text-[10.5px] whitespace-nowrap text-[#64748b] line-through">
                              {formattedPrice.strikeIntl}
                            </span>
                          )}
                        </div>
                        <span
                          className={`v2-mono-num inline-flex shrink-0 items-center gap-1 text-[11px] font-medium whitespace-nowrap ${
                            isLinux ? 'text-[#92400e]' : 'text-[#475569]'
                          }`}
                        >
                          <Clock
                            className={`h-3 w-3 shrink-0 ${isLinux ? 'text-[#b45309]' : 'text-[#047857]'}`}
                            aria-hidden="true"
                          />
                          {planCopy.deliveryTime}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11.5px] font-semibold">
                        <span
                          className={
                            isLinux
                              ? 'text-[#92400e]'
                              : isSelected
                                ? 'text-[#047857]'
                                : 'text-[#64748b]'
                          }
                        >
                          {isSelected ? copy.colActiveLabel : copy.colCompareLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <kbd
                            aria-hidden="true"
                            className={`v2-mono-num hidden h-4 min-w-[16px] items-center justify-center rounded border px-1 text-[9.5px] leading-none font-semibold transition-colors sm:inline-flex ${
                              isLinux
                                ? isSelected
                                  ? 'border-[#f59e0b]/70 bg-[#f59e0b]/20 text-[#fbbf24]'
                                  : 'border-white/20 bg-white/5 text-slate-300 group-hover:border-[#fbbf24]/50 group-hover:text-[#fbbf24]'
                                : isSelected
                                  ? 'border-[#047857]/40 bg-[#ecfdf5] text-[#047857]'
                                  : 'border-[#e2e8f0] bg-[#f8fafc] text-[#64748b] group-hover:border-[#047857]/35 group-hover:text-[#047857]'
                            }`}
                          >
                            {index + 1}
                          </kbd>
                          <ArrowRight
                            className={`h-3.5 w-3.5 transition-transform duration-200 rtl:-scale-x-100 ${
                              isLinux
                                ? 'text-[#fbbf24] group-hover:translate-x-1'
                                : isSelected
                                  ? 'translate-x-0.5 text-[#047857]'
                                  : 'text-[#64748b] group-hover:translate-x-1 group-hover:text-[#047857]'
                            }`}
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Barra empresarial resumen con Blur Exit (.15s) -> Rise al cambiar plan seleccionado */}
            <div ref={briefBarRef} className="mt-3 scroll-mt-[106px] sm:scroll-mt-[72px]">
              <KineticStage activeKey={`${selectedPlan.id}-${lang}`}>
                <div
                  key={`${selectedPlan.id}-${lang}-${focusPulseKey}`}
                  data-kinetic-item
                  data-brief-bar="true"
                  className={`relative flex flex-col justify-between gap-3 overflow-hidden rounded-lg border bg-white p-3.5 shadow-xs lg:flex-row lg:items-center lg:px-5 ${
                    selectedPlan.isLinuxSpecial
                      ? 'v2-focus-ring-amber border-[#f59e0b]/45'
                      : 'v2-focus-ring border-[#047857]/35'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 bottom-0 left-0 w-1 ${
                      selectedPlan.isLinuxSpecial ? 'bg-[#f59e0b]' : 'bg-[#047857]'
                    }`}
                  />
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                    <span className="v2-display inline-flex items-center gap-1.5 font-bold text-[#0f172a]">
                      <Zap className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                      {selectedPlanCopy.name}:
                    </span>
                    {selectedPlanCopy.highlights.map((item) => (
                      <span key={item} className="inline-flex items-center gap-1.5 text-[#334155]">
                        <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {selectedPlan.isLinuxSpecial && (
                      <Link
                        href="/linux"
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b] px-3 py-1.5 text-xs font-extrabold text-[#0f172a] shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#fbbf24]"
                      >
                        <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.linuxExploreBtn}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleCopyBrief()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#047857]/40 hover:text-[#047857]"
                    >
                      {briefCopied ? (
                        <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{briefCopied ? copy.copyBriefDone : copy.copyBriefBtn}</span>
                    </button>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#047857]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {selectedPlanCopy.availability}
                    </span>
                  </div>
                </div>
              </KineticStage>
            </div>
            <YearEndOffer
              serviceId={selectedPlan.id}
              tier={tier}
              payments={payments}
              onPaymentsChange={setPayments}
              language={lang}
            />
          </section>

          {/* 4. MATRIZ ESTILO AWS WORKSPACES */}
          <section
            ref={matrixSectionRef}
            aria-label="Technical comparison matrix"
            className="scroll-mt-[106px] sm:scroll-mt-[72px]"
          >
            {/* Selector rápido de columna + Ficha móvil del plan activo (visible en pantallas chicas <md) */}
            <div className="mb-3 rounded-lg border border-[#e2e8f0] bg-white p-3.5 shadow-2xs md:hidden">
              <div
                className="mb-2.5 flex flex-wrap gap-1.5"
                role="group"
                aria-label="Plan selector"
              >
                {SERVICE_PLANS.map((col) => {
                  const colCopy = copy.plans[col.id] ?? copy.plans['tienda-turnos']!
                  const isActive = col.id === selectedPlan.id
                  const isLinux = Boolean(col.isLinuxSpecial)
                  return (
                    <button
                      key={col.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => focusMatrixColumn(col.id, false)}
                      className={`v2-mono-num inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] leading-none font-bold whitespace-nowrap transition-colors ${
                        isLinux
                          ? isActive
                            ? 'border-[#f59e0b] bg-[#0f172a] text-[#fbbf24]'
                            : 'border-[#f59e0b]/45 bg-[#fffbeb] text-[#92400e]'
                          : isActive
                            ? 'border-[#047857] bg-[#047857] text-white'
                            : 'border-[#e2e8f0] bg-[#f8fafc] text-[#334155]'
                      }`}
                    >
                      <span>{col.code}</span>
                      <span className="font-sans font-semibold">· {colCopy.name}</span>
                    </button>
                  )
                })}
              </div>

              <div className="divide-y divide-[#f1f5f9] rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-3 py-1 text-[12px]">
                {MATRIX_ROW_KEYS.map((rowKey) => {
                  const val = selectedPlan.checks[rowKey]
                  const isLinux = Boolean(selectedPlan.isLinuxSpecial)
                  const isOptional = val === 'Opcional' || val.startsWith('N/A')
                  return (
                    <div key={rowKey} className="flex items-center justify-between gap-2 py-2">
                      <span className="font-medium text-[#334155]">{copy.rows[rowKey]}</span>
                      <span
                        className={`v2-mono-num inline-flex shrink-0 items-center gap-1 font-bold whitespace-nowrap ${
                          isLinux || isOptional ? 'text-[#b45309]' : 'text-[#047857]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
                        <span>{val}</span>
                      </span>
                    </div>
                  )
                })}
                <div className="flex items-center justify-between gap-2 pt-2.5 pb-1.5">
                  <span className="font-bold text-[#0f172a]">{copy.matrixDeliveryRow}</span>
                  <span className="v2-display v2-mono-num font-extrabold whitespace-nowrap text-[#0f172a]">
                    {formatPlanPrice(selectedPlan)} · {selectedPlanCopy.deliveryTime}
                  </span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#e2e8f0] bg-white shadow-xs">
              <table className="w-full min-w-[780px] border-collapse text-center text-[12.5px]">
                <thead>
                  <tr>
                    <th
                      className="w-[220px] min-w-[205px] bg-[#f8fafc] p-0"
                      aria-label={copy.matrixHeaderCol}
                    />
                    {SERVICE_PLANS.map((col) => {
                      const isActive = col.id === selectedPlan.id
                      const isLinux = Boolean(col.isLinuxSpecial)
                      return (
                        <th
                          key={col.id}
                          className="w-[140px] min-w-[135px] bg-[#f8fafc] p-0 align-bottom"
                        >
                          <div
                            className={`px-2 py-1.5 text-[11px] leading-none font-bold tracking-wide whitespace-nowrap transition-all duration-200 ${
                              isLinux
                                ? 'bg-[#f59e0b] text-[#0f172a] opacity-100'
                                : isActive
                                  ? 'bg-[#047857] text-white opacity-100'
                                  : 'bg-[#047857] text-white opacity-0'
                            }`}
                          >
                            {isLinux
                              ? copy.linuxBadge
                              : col.recommended
                                ? copy.colRecommended
                                : copy.colSelected}
                          </div>
                        </th>
                      )
                    })}
                  </tr>

                  <tr className="bg-white">
                    <th className="h-[54px] border-b border-[#e2e8f0] px-4 text-start text-[12px] font-bold uppercase tracking-wider text-[#475569]">
                      {copy.matrixHeaderCol}
                    </th>
                    {SERVICE_PLANS.map((col) => {
                      const colCopy = copy.plans[col.id] ?? copy.plans['tienda-turnos']!
                      const isActive = col.id === selectedPlan.id
                      const isLinux = Boolean(col.isLinuxSpecial)
                      return (
                        <th
                          key={col.id}
                          className={`p-0 align-middle transition-colors ${
                            isLinux
                              ? isActive
                                ? 'border-x-2 border-t-2 border-[#f59e0b] bg-[#fffbeb]'
                                : 'border-b border-[#e2e8f0] bg-[#fffbeb]/60 hover:bg-[#fef3c7]/60'
                              : isActive
                                ? 'border-x-2 border-t-2 border-[#047857] bg-[#ecfdf5]/40'
                                : 'border-b border-[#e2e8f0] hover:bg-[#f8fafc]'
                          }`}
                        >
                          <button
                            ref={(el) => {
                              matrixHeaderRefs.current[col.id] = el
                            }}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => focusMatrixColumn(col.id, false)}
                            className={`flex w-full cursor-pointer flex-col items-center px-2 py-3 focus-visible:outline-2 focus-visible:outline-[#047857] ${
                              isActive ? (isLinux ? 'v2-focus-ring-amber' : 'v2-focus-ring') : ''
                            }`}
                          >
                            <span
                              className={`v2-display text-[13px] font-bold ${
                                isLinux ? 'text-[#b45309]' : 'text-[#0f172a]'
                              }`}
                            >
                              {colCopy.name}
                            </span>
                            <span
                              className={`v2-mono-num text-[10.5px] font-normal ${
                                isLinux ? 'text-[#d97706]' : 'text-[#64748b]'
                              }`}
                            >
                              {col.code}
                            </span>
                          </button>
                        </th>
                      )
                    })}
                  </tr>
                </thead>

                <tbody>
                  {MATRIX_ROW_KEYS.map((rowKey, rowIndex) => {
                    const isStriped = rowIndex % 2 === 0
                    const rowBg = isStriped ? 'bg-[#f8fafc]' : 'bg-white'

                    return (
                      <tr
                        key={rowKey}
                        className={`${rowBg} transition-colors hover:bg-[#f1f5f9]/70`}
                      >
                        <td className="h-[46px] px-4 text-start font-medium text-[#0f172a]">
                          <div className="relative inline-flex items-center gap-1.5">
                            <span>{copy.rows[rowKey]}</span>
                            <button
                              type="button"
                              aria-label={copy.rows[rowKey]}
                              aria-expanded={activeTooltip === rowKey}
                              aria-controls={`v2-tooltip-${rowKey}`}
                              onClick={() =>
                                setActiveTooltip((prev) => (prev === rowKey ? null : rowKey))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                  setActiveTooltip(null)
                                }
                              }}
                              className="cursor-pointer text-[#64748b] transition-colors hover:text-[#047857]"
                            >
                              <Info className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            {activeTooltip === rowKey && (
                              <div
                                id={`v2-tooltip-${rowKey}`}
                                role="tooltip"
                                className="v2-enter absolute top-6 left-0 z-30 w-64 rounded-md border border-[#cbd5e1] bg-white p-2.5 text-start text-[11.5px] font-normal text-[#334155] shadow-lg"
                              >
                                {copy.rowTooltips[rowKey]}
                              </div>
                            )}
                          </div>
                        </td>

                        {SERVICE_PLANS.map((col, colIdx) => {
                          const isActive = col.id === selectedPlan.id
                          const isLinux = Boolean(col.isLinuxSpecial)
                          const val = col.checks[rowKey]
                          const isOptional = val === 'Opcional' || val.startsWith('N/A')
                          const isLatencyRow = rowKey === 'latency'

                          return (
                            <td
                              key={`${col.id}-${checkRunId}`}
                              onClick={() => focusMatrixColumn(col.id, false)}
                              className={`cursor-pointer px-2 py-2 align-middle transition-colors ${
                                isLinux
                                  ? isActive
                                    ? 'border-x-2 border-[#f59e0b] bg-[#fffbeb]/80'
                                    : 'bg-[#fffbeb]/35'
                                  : isActive
                                    ? 'border-x-2 border-[#047857] bg-[#ecfdf5]/30'
                                    : ''
                              }`}
                            >
                              {cellState === 'checking' ? (
                                <span className="inline-flex items-center justify-center text-[#64748b]">
                                  <RefreshCw
                                    className="h-3.5 w-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                </span>
                              ) : (
                                <span
                                  style={{ animationDelay: `${(rowIndex + colIdx) * 18}ms` }}
                                  className={`v2-check-pop inline-flex items-center gap-1 font-semibold ${
                                    isLatencyRow ? 'v2-mono-num' : ''
                                  } ${isLinux || isOptional ? 'text-[#b45309]' : 'text-[#047857]'}`}
                                >
                                  <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                                  <span>{val}</span>
                                </span>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}

                  <tr className="bg-white">
                    <td className="h-[58px] border-t border-[#e2e8f0] px-4 text-start font-bold text-[#0f172a]">
                      {copy.matrixDeliveryRow}
                    </td>
                    {SERVICE_PLANS.map((col) => {
                      const colCopy = copy.plans[col.id] ?? copy.plans['tienda-turnos']!
                      const isActive = col.id === selectedPlan.id
                      const isLinux = Boolean(col.isLinuxSpecial)
                      const colPrice = formatTierSetup(col.id, tier)
                      return (
                        <td
                          key={col.id}
                          onClick={() => focusMatrixColumn(col.id, false)}
                          className={`cursor-pointer px-2 py-3 align-middle transition-colors ${
                            isLinux
                              ? isActive
                                ? 'border-x-2 border-b-2 border-[#f59e0b] bg-[#fef3c7]/80'
                                : 'border-t border-[#e2e8f0] bg-[#fffbeb]/60'
                              : isActive
                                ? 'border-x-2 border-b-2 border-[#047857] bg-[#ecfdf5]/60'
                                : 'border-t border-[#e2e8f0]'
                          }`}
                        >
                          <div
                            key={tier}
                            className={`v2-display v2-mono-num v2-price-flash text-[13.5px] font-extrabold ${
                              isLinux ? 'text-[#92400e]' : 'text-[#0f172a]'
                            }`}
                          >
                            {colPrice.primary}
                          </div>
                          {colPrice.strikeIntl && (
                            <div className="v2-mono-num text-[10px] text-[#64748b] line-through">
                              {colPrice.strikeIntl}
                            </div>
                          )}
                          <div className="v2-mono-num text-[11px] font-medium text-[#475569]">
                            {colCopy.deliveryTime}
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Barra SLA Empresarial Compacta */}
            <div className="mt-4 flex flex-col items-start justify-between gap-2 rounded-lg border border-[#e2e8f0] bg-white px-4 py-3 text-xs text-[#475569] sm:flex-row sm:items-center">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#0f172a]">
                <ShieldCheck className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                {copy.slaBannerLabel}:
              </span>
              <span className="v2-mono-num">{copy.slaCopy}</span>
            </div>
          </section>
        </main>

        {/* 5. FOOTER FIJO SOBRIO */}
        <footer className="relative z-40 flex min-h-[44px] w-full items-center justify-between border-t border-[#1e293b] bg-[#0f172a] px-3 py-2 text-[11px] text-[#cbd5e1] sm:px-4 sm:text-[11.5px] md:fixed md:bottom-0 md:left-0 md:h-[36px] md:min-h-0 md:py-0">
          <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap sm:gap-4">
            <ExeBrandLogo className="h-3.5 w-auto shrink-0 text-white" />
            <Link
              href="/privacidad"
              className="rounded-sm text-[#cbd5e1] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              {copy.footerPrivacy}
            </Link>
            <Link
              href="/terminos"
              className="rounded-sm text-[#cbd5e1] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              {copy.footerTerms}
            </Link>
          </div>
          <div className="hidden shrink-0 whitespace-nowrap md:block">{copy.footerRights}</div>
        </footer>

        <V2BackToTopButton />

        {/* 6. UMBRAL DE VERSIONES — doble hover para volver a elegir Classic o V2 */}
        <FaceReturnDock currentFace="v2" />
      </div>
    </ErrorBoundary>
  )
}
