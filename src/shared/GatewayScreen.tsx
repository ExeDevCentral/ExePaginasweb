/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Gateway Editorial Minimalista: Díptico arquitectónico asimétrico con
 * cuadrícula de doble escala y cadencia cromática psicológica cada 6s
 * (Confianza · Seguridad · Previsibilidad · Estabilidad), autodetección i18n
 * y selector de globo en 7 idiomas.
 */
'use client'

import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowUpRight, Check } from 'lucide-react'
import { CountryFlag } from '@/shared/ui/CountryFlag'
import i18n, { syncHtmlLangAttributes } from '@/core/i18n/config'
import {
  SUPPORTED_LANGUAGES,
  detectClientLanguage,
  persistLanguagePreference,
  type DetectionSource,
  type SupportedLang,
} from '@/core/i18n/languageDetector'
import { GATEWAY_COPY } from '@/shared/gateway-i18n'
import { type SiteFace, useFacePreference } from '@/shared/face-preference'
import { MaskReveal, prefersReducedMotionNow, useKineticStagger } from '@/shared/kineticMotion'
import gsap from 'gsap'

interface LocalDeskClock {
  timeText: string
  isBusinessWindow: boolean
}

interface GridTonePhase {
  id: 'trust' | 'security' | 'predictability' | 'stability'
  layerClass: string
  accentHex: string
  badgeTextClass: string
  groupHoverTextClass: string
  dotBgClass: string
  keycapHoverClass: string
}

const GRID_PHASES: readonly GridTonePhase[] = [
  {
    id: 'trust',
    layerClass: 'gw-grid-trust',
    accentHex: '#3b82f6',
    badgeTextClass: 'text-blue-300',
    groupHoverTextClass: 'group-hover:text-blue-300',
    dotBgClass: 'bg-blue-400',
    keycapHoverClass: 'group-hover:border-blue-400/60 group-hover:text-blue-300',
  },
  {
    id: 'security',
    layerClass: 'gw-grid-security',
    accentHex: '#10b981',
    badgeTextClass: 'text-emerald-300',
    groupHoverTextClass: 'group-hover:text-emerald-300',
    dotBgClass: 'bg-emerald-400',
    keycapHoverClass: 'group-hover:border-emerald-400/60 group-hover:text-emerald-300',
  },
  {
    id: 'predictability',
    layerClass: 'gw-grid-predictability',
    accentHex: '#0ea5e9',
    badgeTextClass: 'text-sky-300',
    groupHoverTextClass: 'group-hover:text-sky-300',
    dotBgClass: 'bg-sky-400',
    keycapHoverClass: 'group-hover:border-sky-400/60 group-hover:text-sky-300',
  },
  {
    id: 'stability',
    layerClass: 'gw-grid-stability',
    accentHex: '#94a3b8',
    badgeTextClass: 'text-slate-200',
    groupHoverTextClass: 'group-hover:text-slate-200',
    dotBgClass: 'bg-slate-300',
    keycapHoverClass: 'group-hover:border-slate-300/60 group-hover:text-slate-200',
  },
]

const PHASE_INTERVAL_MS = 6000

const COMPASS_CX = 1180
const COMPASS_CY = 210
const COMPASS_OUTER_R = 360
const COMPASS_INNER_R = 255
const COMPASS_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const rad = (idx * 15 * Math.PI) / 180
  const isMajor = idx % 3 === 0
  const len = isMajor ? 11 : 6
  const x1 = (COMPASS_CX + Math.cos(rad) * (COMPASS_OUTER_R - len)).toFixed(1)
  const y1 = (COMPASS_CY + Math.sin(rad) * (COMPASS_OUTER_R - len)).toFixed(1)
  const x2 = (COMPASS_CX + Math.cos(rad) * COMPASS_OUTER_R).toFixed(1)
  const y2 = (COMPASS_CY + Math.sin(rad) * COMPASS_OUTER_R).toFixed(1)
  return { x1, y1, x2, y2, isMajor }
})

const TOP_RULER_TICKS = Array.from({ length: 27 }, (_, idx) => 96 + idx * 48)
const LEFT_RULER_TICKS = Array.from({ length: 15 }, (_, idx) => 96 + idx * 48)

function readArgentinaClock(): LocalDeskClock {
  try {
    const now = new Date()
    const parts = new Intl.DateTimeFormat('es-AR', {
      timeZone: 'America/Argentina/Buenos_Aires',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now)

    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '12')
    const minute = parts.find((p) => p.type === 'minute')?.value ?? '00'
    const weekday = (parts.find((p) => p.type === 'weekday')?.value ?? '').toLowerCase()
    const isWeekend =
      weekday.startsWith('sáb') || weekday.startsWith('sab') || weekday.startsWith('dom')

    return {
      timeText: `${String(hour).padStart(2, '0')}:${minute} ART`,
      isBusinessWindow: !isWeekend && hour >= 9 && hour < 19,
    }
  } catch {
    return { timeText: 'UTC-3 ART', isBusinessWindow: true }
  }
}

function ExeMark({ accentHex, className }: { accentHex: string; className?: string }) {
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
      <rect
        x="493"
        y="165"
        width="35"
        height="35"
        fill={accentHex}
        rx="3"
        className="transition-[fill] duration-1000"
      />
    </svg>
  )
}

function runWithViewTransition(action: () => void): void {
  if (typeof document !== 'undefined' && 'startViewTransition' in document) {
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => unknown
    }
    if (typeof docWithVT.startViewTransition === 'function') {
      docWithVT.startViewTransition(action)
      return
    }
  }
  action()
}

export default function GatewayScreen() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { face, isReady, setFace } = useFacePreference()
  const [navigatingTo, setNavigatingTo] = useState<SiteFace | null>(null)
  const [hoveredDoor, setHoveredDoor] = useState<SiteFace | null>(null)
  const [clock, setClock] = useState<LocalDeskClock | null>(null)
  const [phaseIndex, setPhaseIndex] = useState<number>(0)
  const [lockedByUser, setLockedByUser] = useState<boolean>(false)
  const [lang, setLang] = useState<SupportedLang>('es')
  const [detectionSource, setDetectionSource] = useState<DetectionSource>('fallback')
  const [langMenuOpen, setLangMenuOpen] = useState<boolean>(false)
  const langMenuRef = useRef<HTMLDivElement | null>(null)
  const gatewayRootRef = useRef<HTMLDivElement | null>(null)
  const beforeSpanRef = useRef<HTMLSpanElement | null>(null)
  const afterSpanRef = useRef<HTMLSpanElement | null>(null)
  const uniqueId = useId().replace(/:/g, '')

  const forceChoose = searchParams?.get('choose') === '1'
  const activePhase = GRID_PHASES[phaseIndex] ?? GRID_PHASES[0]!
  const copy = GATEWAY_COPY[lang] ?? GATEWAY_COPY.es
  const activeLangOption =
    SUPPORTED_LANGUAGES.find((item) => item.code === lang) ?? SUPPORTED_LANGUAGES[0]!

  // guardrail-ok(useEffect): hidratación de reloj local ART + autodetección de idioma tras SSR
  useEffect(() => {
    setClock(readArgentinaClock())
    const detected = detectClientLanguage()
    setLang(detected.lang)
    setDetectionSource(detected.source)
    syncHtmlLangAttributes(detected.lang)
    if (i18n.language !== detected.lang) {
      void i18n.changeLanguage(detected.lang)
    }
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

  // guardrail-ok(useEffect): cadencia metronómica previsible cada 6s sobre la cuadrícula (respeta prefers-reduced-motion)
  useEffect(() => {
    if (lockedByUser || typeof window === 'undefined') return
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const timer = window.setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % GRID_PHASES.length)
    }, PHASE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [lockedByUser])

  // guardrail-ok(useEffect): redirección de preferencia persistida en localStorage hacia /classic o /v2
  useEffect(() => {
    if (!isReady || forceChoose) return
    if (face === 'classic' || face === 'v2') {
      router.replace(`/${face}`)
    }
  }, [face, forceChoose, isReady, router])

  const handleSelectLanguage = useCallback((nextLang: SupportedLang) => {
    setLang(nextLang)
    setDetectionSource('localStorage')
    setLangMenuOpen(false)
    persistLanguagePreference(nextLang)
    syncHtmlLangAttributes(nextLang)
    void i18n.changeLanguage(nextLang)
  }, [])

  const doorsStaggerRef = useKineticStagger(lang)
  const gatewayMainRef = useRef<HTMLElement>(null)

  const handleSelectFace = useCallback(
    (selected: SiteFace) => {
      setNavigatingTo(selected)
      setFace(selected)
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
      }
      const go = () => {
        runWithViewTransition(() => {
          router.push(`/${selected}`, { scroll: true })
        })
      }
      if (gatewayMainRef.current && !prefersReducedMotionNow()) {
        gsap.to(gatewayMainRef.current, {
          opacity: 0,
          filter: 'blur(6px)',
          duration: 0.15,
          ease: 'power2.in',
          onComplete: go,
        })
      } else {
        go()
      }
    },
    [router, setFace]
  )

  // guardrail-ok(useEffect): suscripción global de teclado (teclas físicas 1 y 2)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (event.key === '1') handleSelectFace('classic')
      if (event.key === '2') handleSelectFace('v2')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleSelectFace])

  const handlePrefetch = (target: SiteFace) => {
    router.prefetch(`/${target}`)
  }

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotionNow()) return
    const root = gatewayRootRef.current
    if (!root) return
    root.style.setProperty('--gw-mx', `${event.clientX}px`)
    root.style.setProperty('--gw-my', `${event.clientY}px`)
    root.style.setProperty('--gw-active', '1')
    const beforeSpanElement = beforeSpanRef.current
    if (beforeSpanElement) {
      const rect = beforeSpanElement.getBoundingClientRect()
      beforeSpanElement.style.setProperty(
        '--gw-hl-x',
        `${(event.clientX - rect.left).toFixed(1)}px`
      )
      beforeSpanElement.style.setProperty('--gw-hl-y', `${(event.clientY - rect.top).toFixed(1)}px`)
    }
    const afterSpanElement = afterSpanRef.current
    if (afterSpanElement) {
      const rect = afterSpanElement.getBoundingClientRect()
      afterSpanElement.style.setProperty('--gw-hl-x', `${(event.clientX - rect.left).toFixed(1)}px`)
      afterSpanElement.style.setProperty('--gw-hl-y', `${(event.clientY - rect.top).toFixed(1)}px`)
    }
  }, [])

  const handlePointerLeave = useCallback(() => {
    const root = gatewayRootRef.current
    if (root) {
      root.style.setProperty('--gw-active', '0')
    }
    const beforeSpanElement = beforeSpanRef.current
    if (beforeSpanElement) {
      beforeSpanElement.style.setProperty('--gw-hl-x', '20%')
      beforeSpanElement.style.setProperty('--gw-hl-y', '30%')
    }
    const afterSpanElement = afterSpanRef.current
    if (afterSpanElement) {
      afterSpanElement.style.setProperty('--gw-hl-x', '68%')
      afterSpanElement.style.setProperty('--gw-hl-y', '55%')
    }
  }, [])

  const useEditorialSerif = lang !== 'ar' && lang !== 'zh-CN'

  const ambientShiftClass =
    hoveredDoor === 'classic'
      ? '-translate-x-[5%]'
      : hoveredDoor === 'v2'
        ? 'translate-x-[5%]'
        : 'translate-x-0'

  const gridTemplateClass =
    hoveredDoor === 'classic'
      ? 'md:grid-cols-[1.14fr_0.86fr]'
      : hoveredDoor === 'v2'
        ? 'md:grid-cols-[0.86fr_1.14fr]'
        : 'md:grid-cols-2'

  return (
    <div
      ref={gatewayRootRef}
      data-face="gateway"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100dvh] flex-col justify-between bg-[#080b11] text-[#f2f2ee] selection:bg-blue-500/25 selection:text-white"
    >
      {/* Fondo arquitectónico de plano: atmósferas reactivas + retícula fiducial 192px + lupa óptica + compás */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {/* Capa 1: Atmósferas asimétricas por fase psicológica con desplazamiento sutil hacia la puerta activa */}
        <div
          className={`absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${ambientShiftClass}`}
        >
          {GRID_PHASES.map((phase, idx) => (
            <div
              key={phase.id}
              className={`gw-grid-layer ${phase.layerClass} absolute inset-0 transition-opacity duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                idx === phaseIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>

        {/* Capa 2: Retícula cartográfica de paso 192px (rieles cortados, sub-ejes 48px, diagonal 45° y cruces fiduciales) */}
        <div
          className="gw-plate-mask absolute inset-0 transition-colors duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ color: activePhase.accentHex }}
        >
          <svg aria-hidden="true" className="h-full w-full">
            <defs>
              <pattern
                id={`${uniqueId}-gw-base`}
                width="192"
                height="192"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 12 0.5 H 180 M 0.5 12 V 180"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.16"
                  strokeWidth="0.75"
                />
                <path
                  d="M 48.5 8 V 184 M 96.5 8 V 184 M 144.5 8 V 184 M 8 48.5 H 184 M 8 96.5 H 184 M 8 144.5 H 184"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.075"
                  strokeWidth="0.6"
                  strokeDasharray="1.5 6.5"
                />
                <path
                  d="M 24 168 L 168 24"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.065"
                  strokeWidth="0.65"
                  strokeDasharray="2 8"
                />
                <path
                  d="M 0 0.5 H 7 M 185 0.5 H 192 M 0.5 0 V 7 M 0.5 185 V 192"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.34"
                  strokeWidth="1"
                />
                <path
                  d="M 94 96.5 H 99 M 96.5 94 V 99"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${uniqueId}-gw-base)`} />
          </svg>
        </div>

        {/* Capa 3: Lupa óptica al cursor (diagonales X 45°/135°, marcas vernier y pines nodales) */}
        <div
          className="gw-arch-lens absolute inset-0 transition-colors duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ color: activePhase.accentHex }}
        >
          <svg aria-hidden="true" className="h-full w-full">
            <defs>
              <pattern
                id={`${uniqueId}-gw-lens`}
                width="192"
                height="192"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 0 0.5 H 192 M 0.5 0 V 192 M 24.5 0 V 4 M 48.5 0 V 6 M 72.5 0 V 4 M 96.5 0 V 7 M 120.5 0 V 4 M 144.5 0 V 6 M 168.5 0 V 4 M 0 24.5 H 4 M 0 48.5 H 6 M 0 72.5 H 4 M 0 96.5 H 7 M 0 120.5 H 4 M 0 144.5 H 6 M 0 168.5 H 4"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.28"
                  strokeWidth="0.75"
                />
                <path
                  d="M 16 16 L 176 176 M 176 16 L 16 176"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.24"
                  strokeWidth="0.7"
                  strokeDasharray="3 5"
                />
                <path
                  d="M 0 0.5 H 9 M 183 0.5 H 192 M 0.5 0 V 9 M 0.5 183 V 192"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.72"
                  strokeWidth="1.2"
                />
                <circle cx="0.5" cy="0.5" r="1.8" fill="currentColor" fillOpacity="0.88" />
                <circle cx="191.5" cy="0.5" r="1.8" fill="currentColor" fillOpacity="0.88" />
                <circle cx="0.5" cy="191.5" r="1.8" fill="currentColor" fillOpacity="0.88" />
                <circle cx="191.5" cy="191.5" r="1.8" fill="currentColor" fillOpacity="0.88" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${uniqueId}-gw-lens)`} />
          </svg>
        </div>

        {/* Capa 4: Compás de plano asimétrico, reglas vernier perimetrales y coordenada de Rosario */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 hidden h-full w-full transition-colors duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:block"
          style={{ color: activePhase.accentHex }}
        >
          <circle
            cx={COMPASS_CX}
            cy={COMPASS_CY}
            r={COMPASS_OUTER_R}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.15"
            strokeWidth="0.85"
          />
          <circle
            cx={COMPASS_CX}
            cy={COMPASS_CY}
            r={COMPASS_INNER_R}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.1"
            strokeWidth="0.75"
            strokeDasharray="3 9"
          />
          {COMPASS_TICKS.map((tick, idx) => (
            <line
              key={idx}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke="currentColor"
              strokeOpacity={tick.isMajor ? 0.24 : 0.12}
              strokeWidth={tick.isMajor ? 1 : 0.7}
            />
          ))}
          <path
            d={`M ${COMPASS_CX - 10} ${COMPASS_CY} H ${COMPASS_CX + 10} M ${COMPASS_CX} ${COMPASS_CY - 10} V ${COMPASS_CY + 10}`}
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="0.8"
          />
          {TOP_RULER_TICKS.map((x, idx) => (
            <line
              key={`top-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={idx % 4 === 0 ? 11 : 6}
              stroke="currentColor"
              strokeOpacity="0.16"
              strokeWidth="0.75"
            />
          ))}
          {LEFT_RULER_TICKS.map((y, idx) => (
            <line
              key={`left-${y}`}
              x1={0}
              y1={y}
              x2={idx % 4 === 0 ? 11 : 6}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.16"
              strokeWidth="0.75"
            />
          ))}
          <text
            x="1392"
            y="784"
            textAnchor="end"
            fill="currentColor"
            fillOpacity="0.22"
            fontSize="10"
            letterSpacing="0.16em"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            32°57′S · 60°38′W
          </text>
        </svg>
      </div>

      {/* Cabecera Editorial Minimalista */}
      <a
        href="#gateway-main-content"
        className="sr-only fixed top-3 left-3 z-50 rounded-md bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg focus:not-sr-only focus:outline-2 focus:outline-offset-2 focus:outline-white"
      >
        {copy.skipToContent}
      </a>
      <header className="relative z-20 border-b border-white/[0.08] px-5 py-4 sm:px-10">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <ExeMark
              accentHex={activePhase.accentHex}
              className="h-3.5 w-auto shrink-0 text-[#f2f2ee]"
            />
            <span className="hidden h-3.5 w-px bg-white/15 sm:block" aria-hidden="true" />
            <span className="hidden truncate text-xs font-medium tracking-tight text-zinc-400 sm:inline">
              {copy.headerRole}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4 text-xs text-zinc-400">
            {/* Selector / Metrónomo discreto del plano cromático */}
            <div
              role="group"
              aria-label="Cadencia cromática del plano"
              className="hidden items-center gap-2 lg:flex"
            >
              <span className="font-mono text-[11px] text-zinc-500">
                {copy.phases[activePhase.id]}
              </span>
              <div className="flex items-center gap-1">
                {GRID_PHASES.map((phase, idx) => {
                  const isCurrent = idx === phaseIndex
                  const phaseLabel = copy.phases[phase.id]
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      title={phaseLabel}
                      aria-label={phaseLabel}
                      aria-pressed={isCurrent}
                      onClick={() => {
                        if (isCurrent && lockedByUser) {
                          setLockedByUser(false)
                        } else {
                          setPhaseIndex(idx)
                          setLockedByUser(true)
                        }
                      }}
                      className="group flex h-5 cursor-pointer items-center px-0.5 focus-visible:outline-1 focus-visible:outline-white/50"
                    >
                      <span
                        className={`block h-[3px] rounded-full transition-all duration-500 ${
                          isCurrent
                            ? `w-5 ${phase.dotBgClass}`
                            : 'w-2 bg-white/15 group-hover:bg-white/35'
                        }`}
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            {clock && (
              <span className="hidden items-center gap-2 font-mono text-[11px] tabular-nums md:inline-flex">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors duration-1000 ${
                    clock.isBusinessWindow ? activePhase.dotBgClass : 'bg-zinc-500'
                  }`}
                  aria-hidden="true"
                />
                <span>Rosario · {clock.timeText}</span>
              </span>
            )}

            {/* Globo Selector de Idioma + Indicador de Autodetección */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((open) => !open)}
                aria-expanded={langMenuOpen}
                aria-haspopup="menu"
                aria-label={`${activeLangOption.short}${detectionSource === 'navigator' ? ` · ${copy.autoDetectedTag}` : ''} — ${copy.languageMenuLabel}: ${activeLangOption.nativeName}`}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.03] px-2.5 font-mono text-[11px] text-zinc-200 transition-colors hover:border-white/35 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                <CountryFlag code={lang} size={15} />
                <span className="font-semibold">{activeLangOption.short}</span>
                {detectionSource === 'navigator' && (
                  <span className="hidden text-[9px] text-zinc-400 sm:inline">
                    · {copy.autoDetectedTag}
                  </span>
                )}
              </button>

              {langMenuOpen && (
                <div
                  role="menu"
                  aria-label={copy.languageMenuLabel}
                  className="absolute inset-e-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-white/15 bg-[#0c1018] p-1.5 shadow-2xl"
                >
                  <div className="mb-1 flex items-center justify-between border-b border-white/[0.08] px-2.5 py-1.5 font-mono text-[10px] text-zinc-400">
                    <span>{copy.languageMenuLabel}</span>
                    <span>7 locales</span>
                  </div>
                  {SUPPORTED_LANGUAGES.map((option) => {
                    const isSelected = option.code === lang
                    return (
                      <button
                        key={option.code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectLanguage(option.code)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs transition-colors ${
                          isSelected
                            ? 'bg-white/[0.09] font-semibold text-white'
                            : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <CountryFlag code={option.code} size={18} />
                          <span className="w-5 font-mono text-[10px] text-zinc-400">
                            {option.short}
                          </span>
                          <span>{option.nativeName}</span>
                        </span>
                        {isSelected && (
                          <Check
                            className={`h-3.5 w-3.5 shrink-0 ${activePhase.badgeTextClass}`}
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
              href="mailto:exemetal@hotmail.com"
              className="inline-flex min-h-[36px] items-center text-xs font-medium text-zinc-200 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
            >
              {copy.directContact}
            </a>
          </div>
        </div>
      </header>

      {/* Cuerpo Central Asimétrico — Encuadre completo en el primer vistazo (768p–1080p) */}
      <main
        ref={gatewayMainRef}
        id="gateway-main-content"
        tabIndex={-1}
        className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-center px-5 py-6 focus:outline-none sm:px-10 sm:py-8"
      >
        {/* Titleplate Editorial de Obsidiana: datum line + tipografía dual con reflejo especular + costura de horizonte y eco */}
        <div
          className="mb-5 max-w-4xl sm:mb-7"
          style={{ '--gw-accent': activePhase.accentHex } as CSSProperties}
        >
          {/* Línea de datum arquitectónica superior */}
          <div className="mb-3 flex items-center gap-3">
            <span className="gw-plaque-well">
              <button
                type="button"
                data-gw-plaque="true"
                onClick={() => {
                  setPhaseIndex((prev) => (prev + 1) % GRID_PHASES.length)
                  setLockedByUser(true)
                }}
                title={`${copy.heroPill} · ${copy.phases[activePhase.id]}`}
                aria-label={`${copy.heroPill} — ${copy.phases[activePhase.id]}`}
                className={`gw-plaque-keycap font-mono text-[11px] font-semibold tracking-[0.08em] ${activePhase.badgeTextClass}`}
              >
                <span className="gw-plaque-led gw-dot-breathe" aria-hidden="true" />
                <span className="relative z-10">{copy.heroPill}</span>
                <span className="gw-plaque-knurl" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </button>
            </span>
            <span
              aria-hidden="true"
              className="h-px w-20 sm:w-32"
              style={{
                background:
                  'linear-gradient(90deg, var(--gw-accent), rgba(255,255,255,0.14) 60%, transparent)',
              }}
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              {copy.phases[activePhase.id]}
            </span>
          </div>

          <h1 className="text-[clamp(1.95rem,4.1vw,3.45rem)] leading-[1.06] tracking-[-0.032em]">
            <MaskReveal triggerKey={lang} innerClassName="pb-[0.08em] pe-[0.08em]">
              <span ref={beforeSpanRef} className="gw-hero-metallic font-display font-semibold">
                {copy.heroBefore}
              </span>{' '}
              <span
                ref={afterSpanRef}
                className={
                  useEditorialSerif
                    ? 'gw-hero-serif-sheen font-serif italic font-normal text-[1.13em] tracking-[-0.015em]'
                    : 'gw-hero-serif-sheen font-display font-semibold'
                }
              >
                {copy.heroAfter}
              </span>
            </MaskReveal>
          </h1>

          {/* Costura especular de horizonte + eco reflejado sobre vidrio obsidiana */}
          <div aria-hidden="true" className="pointer-events-none select-none">
            <div className="gw-horizon-seam mt-2.5 w-full max-w-[660px]" />
            <div className="gw-mirror-stage hidden max-w-4xl sm:block">
              <div className="gw-mirror-reflection pb-[0.08em] pe-[0.08em] text-[clamp(1.95rem,4.1vw,3.45rem)] leading-[1.06] tracking-[-0.032em]">
                <span className="gw-hero-metallic font-display font-semibold">
                  {copy.heroBefore}
                </span>{' '}
                <span
                  className={
                    useEditorialSerif
                      ? 'gw-hero-serif-sheen font-serif italic font-normal text-[1.13em] tracking-[-0.015em]'
                      : 'gw-hero-serif-sheen font-display font-semibold'
                  }
                >
                  {copy.heroAfter}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-2.5 max-w-[58ch] border-s border-white/15 ps-3.5 text-sm leading-relaxed text-zinc-300/85 sm:mt-1.5 sm:text-[15px]">
            {copy.heroSubtitle}
          </p>
        </div>

        {/* Díptico Arquitectónico Proporcional con Stagger Rise GSAP (.4s, stagger .05s) */}
        <div
          ref={doorsStaggerRef}
          role="group"
          aria-label={copy.selectorAria}
          onMouseLeave={() => setHoveredDoor(null)}
          className={`grid grid-cols-1 border-y border-white/[0.11] bg-[#080b11]/55 backdrop-blur-[2px] transition-[grid-template-columns] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:divide-x md:divide-white/[0.11] ${gridTemplateClass}`}
        >
          {/* Entrada 01 — Classic */}
          <button
            data-kinetic-item
            type="button"
            onClick={() => handleSelectFace('classic')}
            onMouseEnter={() => {
              setHoveredDoor('classic')
              handlePrefetch('classic')
            }}
            onFocus={() => {
              setHoveredDoor('classic')
              handlePrefetch('classic')
            }}
            disabled={navigatingTo !== null}
            className="fx-sheen-card group relative flex min-h-[240px] cursor-pointer flex-col justify-between border-b border-white/[0.11] bg-transparent py-6 text-start transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/[0.025] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-400 active:scale-[0.998] disabled:opacity-50 md:border-b-0 md:px-7"
          >
            <div>
              <div className="flex items-center justify-between gap-4 font-mono text-xs tabular-nums text-zinc-500">
                <span className="text-zinc-300">{copy.classicTag}</span>
                <kbd
                  className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded border border-white/15 bg-white/[0.03] px-1.5 text-[11px] text-zinc-300 transition-colors ${activePhase.keycapHoverClass}`}
                >
                  1
                </kbd>
              </div>

              <h2 className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-[#f2f2ee] sm:text-3xl">
                {copy.classicTitle}
              </h2>
              <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-zinc-400">
                {copy.classicDesc}
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/[0.07] pt-4">
              <span className="font-mono text-[11px] text-zinc-500">{copy.classicMeta}</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#f2f2ee] transition-colors duration-500 ${activePhase.groupHoverTextClass}`}
              >
                <span>{navigatingTo === 'classic' ? copy.classicOpening : copy.classicCta}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </span>
            </div>
          </button>

          {/* Entrada 02 — V2 Cloud Utility */}
          <button
            data-kinetic-item
            type="button"
            onClick={() => handleSelectFace('v2')}
            onMouseEnter={() => {
              setHoveredDoor('v2')
              handlePrefetch('v2')
            }}
            onFocus={() => {
              setHoveredDoor('v2')
              handlePrefetch('v2')
            }}
            disabled={navigatingTo !== null}
            className="fx-sheen-card group relative flex min-h-[240px] cursor-pointer flex-col justify-between bg-transparent py-6 text-start transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/[0.025] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-400 active:scale-[0.998] disabled:opacity-50 md:px-7"
          >
            <div>
              <div className="flex items-center justify-between gap-4 font-mono text-xs tabular-nums text-zinc-500">
                <span className={`transition-colors duration-1000 ${activePhase.badgeTextClass}`}>
                  {copy.v2Tag}
                </span>
                <kbd
                  className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded border border-white/15 bg-white/[0.03] px-1.5 text-[11px] text-zinc-300 transition-colors ${activePhase.keycapHoverClass}`}
                >
                  2
                </kbd>
              </div>

              <h2 className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-[#f2f2ee] sm:text-3xl">
                {copy.v2Title}
              </h2>
              <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-zinc-400">
                {copy.v2Desc}
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/[0.07] pt-4">
              <span className="font-mono text-[11px] text-zinc-500">{copy.v2Meta}</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#f2f2ee] transition-colors duration-500 ${activePhase.groupHoverTextClass}`}
              >
                <span>{navigatingTo === 'v2' ? copy.v2Opening : copy.v2Cta}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </span>
            </div>
          </button>
        </div>
      </main>

      {/* Pie Técnico con Accesos Directos Silenciosos */}
      <footer className="relative z-10 border-t border-white/[0.08] px-5 py-4 text-xs text-zinc-500 sm:px-10">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <span>{copy.footerCopyright}</span>

          <nav
            aria-label="Accesos rápidos"
            className="flex flex-wrap items-center gap-5 font-mono text-[11px]"
          >
            <Link
              href="/cotizador"
              className="rounded-sm text-zinc-400 transition-colors hover:text-[#f2f2ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              /cotizador
            </Link>
            <Link
              href="/tienda"
              className="rounded-sm text-zinc-400 transition-colors hover:text-[#f2f2ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              /tienda
            </Link>
            <Link
              href="/dashboard"
              className="rounded-sm text-zinc-400 transition-colors hover:text-[#f2f2ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              /panel
            </Link>
            <span className="hidden text-zinc-600 md:inline">{copy.footerKeyboard}</span>
          </nav>
        </div>
      </footer>
    </div>
  )
}
