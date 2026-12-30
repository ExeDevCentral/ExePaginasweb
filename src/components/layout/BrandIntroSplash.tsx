/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * BrandIntroSplash: Escenario arquitectónico de pre-carga Felices Fiestas 2027.
 * Compone la tarjeta 9:16 dentro de una vitrina CNC de obsidiana y champán sobre
 * cortina opaca #050609, cerrando con un finale 3D hiperespacial y pirotécnico
 * en Canvas (420 estelas warp, 5 carcasas 3D, shockwaves y flare anamórfico).
 */
'use client'

import React, {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { BorderBeam } from '@/components/fx'
import { MOTION } from '@/lib/motion'
import {
  FINALE_LEAD_IN_MS,
  FINALE_TAIL_MS,
  startSplashCanvasEngine,
  type SplashCanvasEngine,
} from './splashHyperspaceFinale'

export const SPLASH_DURATION_MS = 4000

const SKIP_PATH_PREFIXES = ['/dashboard', '/login', '/auth'] as const

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

const COMPASS_CX = 360
const COMPASS_CY = 360
const COMPASS_OUTER_R = 345
const COMPASS_INNER_R = 275

const COMPASS_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const rad = (idx * 15 * Math.PI) / 180
  const isMajor = idx % 3 === 0
  const len = isMajor ? 14 : 7
  return {
    x1: (COMPASS_CX + Math.cos(rad) * (COMPASS_OUTER_R - len)).toFixed(1),
    y1: (COMPASS_CY + Math.sin(rad) * (COMPASS_OUTER_R - len)).toFixed(1),
    x2: (COMPASS_CX + Math.cos(rad) * COMPASS_OUTER_R).toFixed(1),
    y2: (COMPASS_CY + Math.sin(rad) * COMPASS_OUTER_R).toFixed(1),
    isMajor,
  }
})

interface ChampagneSpark {
  left: string
  top: string
  size: number
  opacity: number
  duration: string
  delay: string
}

const CHAMPAGNE_SPARKS: readonly ChampagneSpark[] = [
  { left: '14%', top: '24%', size: 2.5, opacity: 0.42, duration: '4.1s', delay: '0.1s' },
  { left: '22%', top: '68%', size: 3, opacity: 0.36, duration: '3.6s', delay: '0.8s' },
  { left: '31%', top: '19%', size: 2, opacity: 0.48, duration: '4.4s', delay: '0.4s' },
  { left: '39%', top: '82%', size: 2.5, opacity: 0.34, duration: '3.9s', delay: '1.2s' },
  { left: '48%', top: '14%', size: 2, opacity: 0.38, duration: '4.2s', delay: '0.6s' },
  { left: '61%', top: '20%', size: 2.5, opacity: 0.44, duration: '3.7s', delay: '1.0s' },
  { left: '68%', top: '76%', size: 2, opacity: 0.4, duration: '4.5s', delay: '0.3s' },
  { left: '76%', top: '34%', size: 3, opacity: 0.35, duration: '3.8s', delay: '1.4s' },
  { left: '84%', top: '62%', size: 2, opacity: 0.46, duration: '4.0s', delay: '0.5s' },
  { left: '90%', top: '26%', size: 2.5, opacity: 0.32, duration: '4.3s', delay: '0.9s' },
]

function shouldSkipSplashForPath(pathname: string | null): boolean {
  if (!pathname) return false
  return SKIP_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

function clearWarpClass(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('exe-warp-active')
  }
}

function prefersReducedMotionNow(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function ExeGoldMark({ className }: Readonly<{ className?: string }>) {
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
        fill="#f3e5c8"
      />
      <path
        d="M 170 0 L 212 0 L 250 64.4 L 288 0 L 330 0 L 271 100 L 330 200 L 288 200 L 250 135.6 L 212 200 L 170 200 L 229 100 Z"
        fill="#f3e5c8"
      />
      <path
        d="M 480 0 L 342.5 0 L 374 42 L 438 42 L 438 79 L 385 79 L 385 121 L 438 121 L 438 158 L 374 158 L 342.5 200 L 480 200 Z"
        fill="#f3e5c8"
      />
      <rect x="493" y="165" width="35" height="35" rx="3" fill="#d9b878" />
    </svg>
  )
}

export default function BrandIntroSplash() {
  const pathname = usePathname()
  const [dismissed, setDismissed] = useState(false)
  const [warping, setWarping] = useState(false)
  const vitrineRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const engineRef = useRef<SplashCanvasEngine | null>(null)
  const warpingRef = useRef(false)
  const finishTimerRef = useRef<number | null>(null)

  // Si la entrada inicial trae un hash de sección (ej. /classic#contact), libera el splash pre-paint.
  useIsomorphicLayoutEffect(() => {
    try {
      sessionStorage.removeItem('exe_splash_seen')
    } catch {
      // ignore restricted storage
    }
    if (window.location.hash) {
      setDismissed(true)
    }
  }, [])

  const shouldRender = !dismissed && !shouldSkipSplashForPath(pathname)

  // Mantiene el splash por encima de cualquier ViewTransition interna (ej. redirección inicial / -> /classic)
  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('exe-splash-active', shouldRender)
    return () => {
      document.documentElement.classList.remove('exe-splash-active')
    }
  }, [shouldRender])

  const launchFinale = useCallback(() => {
    if (warpingRef.current) return
    if (prefersReducedMotionNow()) {
      clearWarpClass()
      setDismissed(true)
      return
    }
    warpingRef.current = true
    if (typeof document !== 'undefined') {
      document.documentElement.classList.add('exe-warp-active')
    }
    setWarping(true)
    engineRef.current?.triggerFinale()
    finishTimerRef.current = window.setTimeout(() => {
      clearWarpClass()
      setDismissed(true)
    }, FINALE_LEAD_IN_MS + FINALE_TAIL_MS)
  }, [])

  // guardrail-ok(useEffect): motor canvas 3D de partículas e hiperespacio durante el splash
  useEffect(() => {
    if (!shouldRender || prefersReducedMotionNow() || !canvasRef.current) return
    const engine = startSplashCanvasEngine(canvasRef.current)
    engineRef.current = engine
    return () => {
      engine.stop()
      if (engineRef.current === engine) {
        engineRef.current = null
      }
    }
  }, [shouldRender])

  // guardrail-ok(useEffect): temporizador de 4s, disparo de finale 3D y atajo Escape
  useEffect(() => {
    if (!shouldRender) return

    const ignitionTimer = window.setTimeout(
      () => {
        launchFinale()
      },
      Math.max(0, SPLASH_DURATION_MS - FINALE_LEAD_IN_MS)
    )

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (finishTimerRef.current !== null) {
          window.clearTimeout(finishTimerRef.current)
          finishTimerRef.current = null
        }
        clearWarpClass()
        setDismissed(true)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(ignitionTimer)
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current)
        finishTimerRef.current = null
      }
      clearWarpClass()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [shouldRender, launchFinale])

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || warpingRef.current) return
    const vitrine = vitrineRef.current
    if (!vitrine) return
    const vw = window.innerWidth || 1
    const vh = window.innerHeight || 1
    const nx = (event.clientX / vw - 0.5) * 2
    const ny = (event.clientY / vh - 0.5) * 2
    const rx = Math.max(-4.5, Math.min(4.5, -ny * 4.2))
    const ry = Math.max(-4.5, Math.min(4.5, nx * 4.2))
    const gx = Math.max(0, Math.min(100, (event.clientX / vw) * 100))
    const gy = Math.max(0, Math.min(100, (event.clientY / vh) * 100))

    vitrine.style.setProperty('--splash-rx', `${rx.toFixed(2)}deg`)
    vitrine.style.setProperty('--splash-ry', `${ry.toFixed(2)}deg`)
    vitrine.style.setProperty('--splash-gx', `${gx.toFixed(1)}%`)
    vitrine.style.setProperty('--splash-gy', `${gy.toFixed(1)}%`)
  }, [])

  const handlePointerLeave = useCallback(() => {
    const vitrine = vitrineRef.current
    if (!vitrine) return
    vitrine.style.setProperty('--splash-rx', '0deg')
    vitrine.style.setProperty('--splash-ry', '0deg')
    vitrine.style.setProperty('--splash-gx', '50%')
    vitrine.style.setProperty('--splash-gy', '35%')
  }, [])

  return (
    <AnimatePresence>
      {shouldRender && (
        <motion.div
          key="brand-intro-splash-screen"
          data-testid="brand-intro-splash"
          role="region"
          aria-label="Felices Fiestas 2027 — ExePaginasWeb"
          initial={false}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.28,
            ease: MOTION.ease.out,
          }}
          style={{
            zIndex: 99999,
            viewTransitionName: 'brand-intro-splash',
            backgroundColor: warping ? 'transparent' : '#050609',
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className={`fixed inset-0 z-[99999] flex flex-col items-center justify-between overflow-hidden px-4 py-4 sm:py-5 select-none ${
            warping ? 'pointer-events-none' : ''
          }`}
        >
          {/* Capa 0: Cortina sólida opaca #050609 + retícula arquitectónica + compás + chispas */}
          <div
            aria-hidden="true"
            style={{ backgroundColor: '#050609' }}
            className={`fx-splash-curtain pointer-events-none fixed inset-0 z-0 overflow-hidden ${
              warping ? 'fx-splash-curtain--open' : ''
            }`}
          >
            {/* Key-light radial champán */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_56%_at_50%_50%,rgba(201,169,110,0.16),rgba(130,96,46,0.06)_44%,transparent_76%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(243,229,200,0.07),transparent_52%)]" />

            {/* Retícula arquitectónica 192px en champán con máscara radial */}
            <div
              className="absolute inset-0 text-[#c9a96e]"
              style={{
                maskImage: 'radial-gradient(ellipse 76% 72% at 50% 50%, #000 18%, transparent 88%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 76% 72% at 50% 50%, #000 18%, transparent 88%)',
              }}
            >
              <svg aria-hidden="true" className="h-full w-full">
                <defs>
                  <pattern
                    id="exe-splash-blueprint"
                    width="192"
                    height="192"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 12 0.5 H 180 M 0.5 12 V 180"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.14"
                      strokeWidth="0.75"
                    />
                    <path
                      d="M 48.5 8 V 184 M 96.5 8 V 184 M 144.5 8 V 184 M 8 48.5 H 184 M 8 96.5 H 184 M 8 144.5 H 184"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.06"
                      strokeWidth="0.6"
                      strokeDasharray="1.5 6.5"
                    />
                    <path
                      d="M 24 168 L 168 24"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.055"
                      strokeWidth="0.65"
                      strokeDasharray="2 8"
                    />
                    <path
                      d="M 94 96.5 H 99 M 96.5 94 V 99"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.24"
                      strokeWidth="0.8"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#exe-splash-blueprint)" />
              </svg>
            </div>

            {/* Compás astrolabio vernier centrado detrás de la vitrina */}
            <div className="absolute inset-0 flex items-center justify-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 720 720"
                className="fx-splash-compass-spin h-[min(92vw,760px)] w-[min(92vw,760px)] text-[#c9a96e]"
              >
                <circle
                  cx={COMPASS_CX}
                  cy={COMPASS_CY}
                  r={COMPASS_OUTER_R}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeWidth="0.9"
                  strokeDasharray="4 10"
                />
                <circle
                  cx={COMPASS_CX}
                  cy={COMPASS_CY}
                  r={COMPASS_INNER_R}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.14"
                  strokeWidth="0.75"
                />
                {COMPASS_TICKS.map((tick, idx) => (
                  <line
                    key={idx}
                    x1={tick.x1}
                    y1={tick.y1}
                    x2={tick.x2}
                    y2={tick.y2}
                    stroke="currentColor"
                    strokeOpacity={tick.isMajor ? 0.34 : 0.16}
                    strokeWidth={tick.isMajor ? 1.15 : 0.7}
                  />
                ))}
              </svg>
            </div>

            {/* 10 micro-destellos bokeh champán determinísticos */}
            {CHAMPAGNE_SPARKS.map((spark, idx) => (
              <span
                key={idx}
                className="fx-splash-spark absolute rounded-full bg-[#f3e5c8]"
                style={
                  {
                    left: spark.left,
                    top: spark.top,
                    width: `${spark.size}px`,
                    height: `${spark.size}px`,
                    boxShadow: '0 0 8px rgba(236, 206, 150, 0.75)',
                    '--spark-op': String(spark.opacity),
                    '--spark-dur': spark.duration,
                    '--spark-delay': spark.delay,
                  } as CSSProperties
                }
              />
            ))}
          </div>

          {/* Capa 1: Contenido Atelier (corona + tríptico + consola) con salto 3D hacia cámara al lanzar finale */}
          <div
            aria-hidden={warping || undefined}
            className={`fx-splash-triptych relative z-10 flex h-full w-full flex-col items-center justify-between ${
              warping ? 'fx-splash-triptych--warp' : ''
            }`}
          >
            {/* Corona superior oficial EXE. */}
            <header className="relative z-10 flex shrink-0 items-center justify-center gap-3 sm:gap-3.5">
              <ExeGoldMark className="h-3.5 w-auto shrink-0 sm:h-4" />
              <span className="h-3 w-px bg-[#c9a96e]/40" aria-hidden="true" />
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#d8be8e] sm:text-[11px]">
                ARQUITECTURA DE SOFTWARE · ROSARIO
              </span>
            </header>

            {/* Tríptico Editorial (Alas en desktop + Vitrina CNC 9:16 central) */}
            <div className="relative z-10 flex min-h-0 w-full max-w-[1160px] flex-1 items-center justify-center gap-7 py-2 xl:gap-12">
              {/* Ala editorial izquierda */}
              <aside
                aria-hidden="true"
                className="hidden w-[220px] shrink-0 flex-col items-end text-right lg:flex xl:w-[260px]"
              >
                <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#c9a96e]">
                  CICLO ANUAL
                </span>
                <p className="mt-1.5 font-serif text-[2rem] leading-[1.05] italic text-[#f3e5c8] xl:text-[2.25rem]">
                  Cierre &amp; Apertura
                </p>
                <div className="my-4 flex w-full items-center justify-end gap-2">
                  <span className="h-px flex-1 bg-linear-to-r from-transparent via-[#c9a96e]/45 to-[#d9b878]/85" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#e6cfa3] shadow-[0_0_8px_rgba(230,207,163,0.7)]" />
                </div>
                <span className="font-mono text-[11px] tracking-[0.22em] tabular-nums text-[#d8be8e]">
                  2026 ── 2027
                </span>
              </aside>

              {/* Vitrina CNC Obsidian-Gold central con inclinación 3D reactiva al cursor */}
              <div className="fx-splash-vitrine-in relative flex shrink-0 items-center justify-center">
                <div
                  ref={vitrineRef}
                  className="fx-splash-tilt relative rounded-[24px] border border-[#c9a96e]/32 bg-linear-to-b from-[#1a1610]/90 via-[#0e0c0a]/92 to-[#090807]/95 p-2.5 shadow-[0_38px_108px_rgba(0,0,0,0.92),0_0_88px_-24px_rgba(201,169,110,0.34),inset_0_1px_0_rgba(243,229,200,0.22)] sm:p-3"
                >
                  {/* Único haz cónico perimetral BorderBeam por viewport */}
                  <BorderBeam color="rgba(236, 206, 150, 0.9)" durationSec={4.5} />

                  {/* 4 escuadras de registro champán en esquinas */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1.5 left-1.5 h-3.5 w-3.5 rounded-tl-[10px] border-t border-l border-[#e6cfa3]/65"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1.5 right-1.5 h-3.5 w-3.5 rounded-tr-[10px] border-t border-r border-[#e6cfa3]/65"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1.5 left-1.5 h-3.5 w-3.5 rounded-bl-[10px] border-b border-l border-[#e6cfa3]/65"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-1.5 bottom-1.5 h-3.5 w-3.5 rounded-br-[10px] border-r border-b border-[#e6cfa3]/65"
                  />

                  {/* Tarjeta 9:16 intacta */}
                  <div className="fx-splash-card-frame relative overflow-hidden rounded-[15px] bg-[#0b0b0c] shadow-[inset_0_0_0_1px_rgba(230,207,163,0.16)]">
                    <img
                      src="/assets/felices-fiestas-2027.webp"
                      alt="Felices Fiestas para mis clientes — ExePaginasWeb 2027"
                      width={576}
                      height={1024}
                      loading="eager"
                      decoding="sync"
                      fetchPriority="high"
                      draggable={false}
                      className="h-full w-full object-cover select-none"
                    />

                    {/* Barrido especular foil diagonal */}
                    <div
                      aria-hidden="true"
                      className="fx-splash-foil-sheen pointer-events-none absolute inset-0"
                    />

                    {/* Reflejo radial reactivo al cursor */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(280px circle at var(--splash-gx, 50%) var(--splash-gy, 35%), rgba(243,229,200,0.14), transparent 68%)',
                        mixBlendMode: 'screen',
                      }}
                    />

                    {/* Filete interior dorado de 1px */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[15px] ring-1 ring-inset ring-[#e6cfa3]/20"
                    />
                  </div>
                </div>
              </div>

              {/* Ala editorial derecha */}
              <aside
                aria-hidden="true"
                className="hidden w-[220px] shrink-0 flex-col items-start text-left lg:flex xl:w-[260px]"
              >
                <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#c9a96e]">
                  EDICIÓN CLIENTES
                </span>
                <p className="mt-1.5 font-serif text-[2rem] leading-[1.05] italic text-[#f3e5c8] xl:text-[2.25rem]">
                  Gracias por confiar
                </p>
                <div className="my-4 flex w-full items-center justify-start gap-2">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#e6cfa3] shadow-[0_0_8px_rgba(230,207,163,0.7)]" />
                  <span className="h-px flex-1 bg-linear-to-l from-transparent via-[#c9a96e]/45 to-[#d9b878]/85" />
                </div>
                <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#d8be8e]">
                  EXEQUIEL ECHEVARRÍA
                </span>
              </aside>
            </div>

            {/* Consola de progreso de 4s y botón Entrar */}
            <footer className="relative z-10 flex w-full max-w-[368px] shrink-0 flex-col items-center gap-2.5">
              <div className="flex w-full items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e6cfa3] opacity-65 motion-reduce:hidden" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#d9b878]" />
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#d8be8e] sm:text-[11px]">
                    2027 · INICIANDO ESTUDIO
                  </span>
                </div>

                <button
                  type="button"
                  onClick={launchFinale}
                  aria-label="Entrar al estudio"
                  className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#c9a96e]/40 bg-[#14120e]/85 px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[#f3e5c8] transition-colors duration-200 hover:border-[#e6cfa3]/75 hover:bg-[#1e1a12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6cfa3]"
                >
                  <span>Entrar</span>
                  <ArrowRight
                    className="h-3 w-3 text-[#d9b878] transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div
                aria-hidden="true"
                className="h-[3px] w-full overflow-hidden rounded-full bg-[#c9a96e]/16 ring-1 ring-inset ring-[#e6cfa3]/12"
              >
                <div className="fx-splash-progress-fill h-full w-full rounded-full bg-linear-to-r from-[#8f6f3e] via-[#f3e5c8] to-[#c9a96e]" />
              </div>
            </footer>
          </div>

          {/* Capa 2: Motor 3D Canvas de hiperespacio y pirotecnia supernova sobre la vitrina y la web */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-20 h-full w-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
