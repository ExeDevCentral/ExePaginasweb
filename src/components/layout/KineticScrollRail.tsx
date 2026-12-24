/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * KineticScrollRail: Rail Vernier vertical interactivo en el borde derecho.
 * - Escala graduada, filamento óptico de progreso, waypoints clicables de sección,
 *   cápsula arrastrable moleteada con flechas direccionales ▲/▼ reactivas a velocidad
 *   y lupa flotante de telemetría (% + sección activa).
 * - Actualizaciones 100% por refs en requestAnimationFrame (cero re-renders por frame).
 */
'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { getGlobalLenis, NAVBAR_SCROLL_OFFSET } from '@/components/shared/scrollUtils'
import { prefersReducedMotion } from '@/lib/motion'

interface Waypoint {
  id: string
  label: string
  ratio: number
  top: number
}

const EXCLUDED_ROUTE_PREFIXES = ['/dashboard', '/login', '/auth'] as const
const RAIL_WIDTH_CSS = '22px'
const ACTIVE_CLASS = 'exe-kinetic-rail-active'
const MAX_WAYPOINTS = 8
const MIN_SECTION_HEIGHT = 120

const SECTION_LABEL_MAP: Record<string, string> = {
  hero: 'Inicio',
  inicio: 'Inicio',
  propiedad: 'Propiedad',
  comparativa: 'Comparativa',
  proceso: 'Proceso',
  'como-trabajamos': 'Proceso',
  soluciones: 'Soluciones',
  portafolio: 'Portafolio',
  portfolio: 'Portafolio',
  demo: 'Demos',
  demos: 'Demos',
  pricing: 'Precios',
  precios: 'Precios',
  roi: 'ROI',
  contact: 'Contacto',
  contacto: 'Contacto',
  footer: 'Final',
  'catalogo-linux': 'Catálogo',
  'simulador-ahorro': 'Simulador',
  'consola-tecnica': 'Consola',
  'planes-linux': 'Planes',
  peluqueria: 'Peluquerías',
  panaderia: 'Gastronomía',
  indumentaria: 'Indumentaria',
  canchas: 'Canchas',
}

function isExcludedRoute(pathname: string | null): boolean {
  if (!pathname) return false
  return EXCLUDED_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

function formatFallbackLabel(raw: string): string {
  const cleaned = raw.replace(/[-_]+/g, ' ').trim()
  if (!cleaned) return 'Sección'
  const firstWords = cleaned.split(/\s+/).slice(0, 2).join(' ')
  return firstWords.charAt(0).toUpperCase() + firstWords.slice(1)
}

function resolveSectionLabel(el: HTMLElement): string {
  const id = el.id?.toLowerCase().trim() || ''
  if (id && SECTION_LABEL_MAP[id]) return SECTION_LABEL_MAP[id]
  if (el.tagName === 'FOOTER') return 'Final'

  const ariaLabel = el.getAttribute('aria-label')?.trim()
  if (ariaLabel && ariaLabel.length <= 24) return ariaLabel

  const heading = el.querySelector('h2, h1')
  const headingText = heading?.textContent?.replace(/\s+/g, ' ').trim()
  if (headingText && headingText.length <= 22) return headingText

  if (id) return formatFallbackLabel(id)
  return 'Sección'
}

function computeWaypoints(): Waypoint[] {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  if (maxScroll <= 40) return []

  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>('section[id], footer[id], footer')
  ).filter((el) => {
    const rect = el.getBoundingClientRect()
    return rect.height >= MIN_SECTION_HEIGHT && el.offsetParent !== null
  })

  const raw: Waypoint[] = []
  const seenIds = new Set<string>()

  for (const el of candidates) {
    const rect = el.getBoundingClientRect()
    const absTop = Math.max(0, rect.top + window.scrollY - NAVBAR_SCROLL_OFFSET)
    const id = el.id || (el.tagName === 'FOOTER' ? '__footer__' : '')
    if (!id || seenIds.has(id)) continue
    seenIds.add(id)

    const ratio = Math.min(1, Math.max(0, el.tagName === 'FOOTER' ? 1 : absTop / maxScroll))
    raw.push({
      id,
      label: resolveSectionLabel(el),
      ratio,
      top: el.tagName === 'FOOTER' ? maxScroll : absTop,
    })
  }

  raw.sort((a, b) => a.ratio - b.ratio)

  // Filtrar waypoints demasiado cercanos verticalmente para mantener el rail limpio
  const spaced: Waypoint[] = []
  for (const wp of raw) {
    const prev = spaced[spaced.length - 1]
    if (!prev || Math.abs(wp.ratio - prev.ratio) >= 0.085) {
      spaced.push(wp)
    }
  }

  if (spaced.length <= MAX_WAYPOINTS) return spaced

  const result: Waypoint[] = []
  for (let i = 0; i < MAX_WAYPOINTS; i++) {
    const idx = Math.round((i * (spaced.length - 1)) / (MAX_WAYPOINTS - 1))
    const item = spaced[idx]
    if (item) result.push(item)
  }
  return result
}

function scrollToDocumentY(targetY: number, immediate: boolean): void {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const clamped = Math.min(maxScroll, Math.max(0, targetY))
  const lenis = getGlobalLenis()
  const reduced = prefersReducedMotion()

  if (lenis) {
    lenis.scrollTo(clamped, {
      immediate: immediate || reduced,
      duration: immediate || reduced ? 0 : 0.65,
    })
    return
  }

  window.scrollTo({
    top: clamped,
    left: 0,
    behavior: immediate || reduced ? 'instant' : 'smooth',
  })
}

export default function KineticScrollRail() {
  const pathname = usePathname()
  const [isEnabled, setIsEnabled] = useState(false)
  const [waypoints, setWaypoints] = useState<Waypoint[]>([])
  const [activeWaypointId, setActiveWaypointId] = useState<string>('')

  const railRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const loupeRef = useRef<HTMLDivElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const sectionRef = useRef<HTMLSpanElement>(null)

  const waypointsRef = useRef<Waypoint[]>([])
  const lastWaypointsSigRef = useRef<string>('')
  const lastStoppedRef = useRef<boolean>(false)
  const activeIdRef = useRef<string>('')
  const isDraggingRef = useRef(false)
  const dragOffsetYRef = useRef(0)
  const prevScrollYRef = useRef(0)
  const prevTimeRef = useRef(0)
  const idleTimerRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  const syncMetricsRef = useRef<() => void>(() => {})

  const updateRailVisuals = useCallback(() => {
    const rail = railRef.current
    const track = trackRef.current
    const thumb = thumbRef.current
    const fill = fillRef.current
    const loupe = loupeRef.current
    const pct = pctRef.current
    const section = sectionRef.current
    if (!rail || !track || !thumb || !fill) return

    const scrollHeight = document.documentElement.scrollHeight
    const innerHeight = window.innerHeight
    const maxScroll = Math.max(1, scrollHeight - innerHeight)
    const scrollY = Math.min(maxScroll, Math.max(0, window.scrollY || 0))
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll))

    const trackHeight = track.clientHeight
    if (trackHeight <= 0) return

    const ratio = Math.min(1, innerHeight / Math.max(1, scrollHeight))
    const thumbHeight = Math.min(132, Math.max(38, Math.round(trackHeight * ratio * 0.92)))
    const maxThumbTop = Math.max(0, trackHeight - thumbHeight)
    const thumbTop = progress * maxThumbTop

    thumb.style.height = `${thumbHeight}px`
    thumb.style.transform = `translate3d(0, ${thumbTop.toFixed(1)}px, 0)`
    fill.style.transform = `scaleY(${progress.toFixed(4)})`

    const now = performance.now()
    const dt = Math.max(16, now - (prevTimeRef.current || now - 16))
    const delta = scrollY - prevScrollYRef.current
    prevScrollYRef.current = scrollY
    prevTimeRef.current = now

    const velocity = Math.min(1, Math.abs(delta / dt) / 2.2)
    rail.style.setProperty('--rail-vel', velocity.toFixed(2))
    if (Math.abs(delta) > 0.5) {
      rail.dataset.dir = delta > 0 ? 'down' : 'up'
    }

    const percent = Math.round(progress * 100)
    thumb.setAttribute('aria-valuenow', String(percent))

    if (pct) {
      pct.textContent = `${String(percent).padStart(2, '0')}%`
    }

    // Determinar sección activa
    const list = waypointsRef.current
    let currentLabel = pathname === '/classic' || pathname === '/v2' ? 'Inicio' : 'Vista'
    let nextActiveId = ''
    for (const wp of list) {
      if (scrollY + innerHeight * 0.28 >= wp.top) {
        currentLabel = wp.label
        nextActiveId = wp.id
      }
    }
    if (section) {
      section.textContent = currentLabel
    }
    if (nextActiveId !== activeIdRef.current) {
      activeIdRef.current = nextActiveId
      setActiveWaypointId(nextActiveId)
    }

    if (loupe) {
      const loupeHeight = loupe.offsetHeight || 24
      const idealTop = thumbTop + thumbHeight / 2 - loupeHeight / 2
      const clampedLoupeTop = Math.min(
        Math.max(0, idealTop),
        Math.max(0, trackHeight - loupeHeight)
      )
      loupe.style.transform = `translate3d(0, ${clampedLoupeTop.toFixed(1)}px, 0)`
    }
  }, [pathname])

  // Evaluar elegibilidad (escritorio fino, ruta permitida, documento scrollable y sin lenis-stopped)
  // guardrail-ok(useEffect): sincroniza activación del rail con matchMedia, ResizeObserver y clase global en <html>
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return

    const mql = window.matchMedia('(min-width: 1024px) and (pointer: fine)')
    lastStoppedRef.current = document.documentElement.classList.contains('lenis-stopped')
    let resizeDebounceTimer: number | null = null

    const evaluate = () => {
      const rootEl = document.documentElement
      const excluded = isExcludedRoute(pathname)
      const scrollable = rootEl.scrollHeight > window.innerHeight + 40
      const stopped = rootEl.classList.contains('lenis-stopped')
      const active = mql.matches && !excluded && scrollable && !stopped

      setIsEnabled(active)

      if (active) {
        if (!rootEl.classList.contains(ACTIVE_CLASS)) {
          rootEl.classList.add(ACTIVE_CLASS)
        }
        if (rootEl.style.getPropertyValue('--kinetic-rail-width') !== RAIL_WIDTH_CSS) {
          rootEl.style.setProperty('--kinetic-rail-width', RAIL_WIDTH_CSS)
        }
        const discovered = computeWaypoints()
        const sig = discovered.map((w) => `${w.id}:${w.label}:${w.ratio.toFixed(3)}`).join('|')
        if (sig !== lastWaypointsSigRef.current) {
          lastWaypointsSigRef.current = sig
          waypointsRef.current = discovered
          setWaypoints(discovered)
        }
      } else {
        if (rootEl.classList.contains(ACTIVE_CLASS)) {
          rootEl.classList.remove(ACTIVE_CLASS)
        }
        if (rootEl.style.getPropertyValue('--kinetic-rail-width')) {
          rootEl.style.removeProperty('--kinetic-rail-width')
        }
      }
    }

    const scheduleEvaluate = () => {
      if (resizeDebounceTimer !== null) {
        window.clearTimeout(resizeDebounceTimer)
      }
      resizeDebounceTimer = window.setTimeout(() => {
        resizeDebounceTimer = null
        evaluate()
      }, 150)
    }

    syncMetricsRef.current = evaluate
    evaluate()

    const delayedRecompute = window.setTimeout(evaluate, 450)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleEvaluate) : null
    ro?.observe(document.body)

    const mo =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            const stopped = document.documentElement.classList.contains('lenis-stopped')
            if (stopped === lastStoppedRef.current) return
            lastStoppedRef.current = stopped
            evaluate()
          })
        : null
    mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    mql.addEventListener('change', evaluate)
    window.addEventListener('resize', scheduleEvaluate)

    return () => {
      if (resizeDebounceTimer !== null) window.clearTimeout(resizeDebounceTimer)
      window.clearTimeout(delayedRecompute)
      ro?.disconnect()
      mo?.disconnect()
      mql.removeEventListener('change', evaluate)
      window.removeEventListener('resize', scheduleEvaluate)
      document.documentElement.classList.remove(ACTIVE_CLASS)
      document.documentElement.style.removeProperty('--kinetic-rail-width')
    }
  }, [pathname])

  // Sincronización continua en scroll vía requestAnimationFrame
  // guardrail-ok(useEffect): enlaza listener pasivo de scroll con requestAnimationFrame sin setState por frame
  useEffect(() => {
    if (!isEnabled) return

    prevScrollYRef.current = window.scrollY || 0
    prevTimeRef.current = performance.now()
    updateRailVisuals()

    const markScrolling = () => {
      const rail = railRef.current
      if (!rail) return
      rail.dataset.scrolling = 'true'
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current)
      }
      idleTimerRef.current = window.setTimeout(() => {
        if (railRef.current && !isDraggingRef.current) {
          railRef.current.dataset.scrolling = 'false'
          railRef.current.dataset.dir = 'idle'
          railRef.current.style.setProperty('--rail-vel', '0')
        }
      }, 1100)
    }

    const onScroll = () => {
      markScrolling()
      if (rafRef.current !== null) return
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null
        updateRailVisuals()
      })
    }

    const onResize = () => {
      const discovered = computeWaypoints()
      waypointsRef.current = discovered
      setWaypoints(discovered)
      updateRailVisuals()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current)
        idleTimerRef.current = null
      }
    }
  }, [isEnabled, updateRailVisuals])

  const scrollFromClientY = (clientY: number, immediate: boolean, offsetInsideThumb = 0) => {
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!track || !thumb) return

    const rect = track.getBoundingClientRect()
    const thumbHeight = thumb.offsetHeight || 40
    const maxThumbTop = Math.max(1, rect.height - thumbHeight)
    const desiredTop = clientY - rect.top - offsetInsideThumb
    const ratio = Math.min(1, Math.max(0, desiredTop / maxThumbTop))
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)

    scrollToDocumentY(ratio * maxScroll, immediate)
  }

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.closest('.fx-scroll-waypoint')) return

    const thumb = thumbRef.current
    if (thumb && target.closest('.fx-scroll-thumb')) return

    e.preventDefault()
    const halfThumb = (thumb?.offsetHeight || 40) / 2
    scrollFromClientY(e.clientY, false, halfThumb)
  }

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()

    const thumb = thumbRef.current
    const rail = railRef.current
    if (!thumb || !rail) return

    const thumbRect = thumb.getBoundingClientRect()
    dragOffsetYRef.current = e.clientY - thumbRect.top
    isDraggingRef.current = true
    rail.dataset.dragging = 'true'
    rail.dataset.scrolling = 'true'
    thumb.setPointerCapture(e.pointerId)
  }

  const handleThumbPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return
    e.preventDefault()
    scrollFromClientY(e.clientY, true, dragOffsetYRef.current)
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return
    isDraggingRef.current = false
    const rail = railRef.current
    if (rail) {
      rail.dataset.dragging = 'false'
      rail.dataset.scrolling = 'false'
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // pointer capture may already be released
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const currentY = window.scrollY || 0
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    const step = Math.round(window.innerHeight * 0.14)
    const page = Math.round(window.innerHeight * 0.82)

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        scrollToDocumentY(currentY + step, false)
        break
      case 'ArrowUp':
        e.preventDefault()
        scrollToDocumentY(currentY - step, false)
        break
      case 'PageDown':
        e.preventDefault()
        scrollToDocumentY(currentY + page, false)
        break
      case 'PageUp':
        e.preventDefault()
        scrollToDocumentY(currentY - page, false)
        break
      case 'Home':
        e.preventDefault()
        scrollToDocumentY(0, false)
        break
      case 'End':
        e.preventDefault()
        scrollToDocumentY(maxScroll, false)
        break
      default:
        break
    }
  }

  if (!isEnabled) return null

  return (
    <aside
      ref={railRef}
      aria-label="Navegación rápida de desplazamiento"
      data-dir="idle"
      data-scrolling="false"
      data-dragging="false"
      className="fx-scroll-rail"
    >
      <button
        type="button"
        onClick={() => scrollToDocumentY(0, false)}
        aria-label="Ir al inicio de la página"
        title="Inicio"
        className="fx-scroll-rail-cap"
      >
        <ChevronUp className="w-3 h-3" strokeWidth={2.5} aria-hidden="true" />
      </button>

      <div ref={trackRef} onPointerDown={handleTrackPointerDown} className="fx-scroll-track">
        {/* Escala Vernier graduada */}
        <div className="fx-scroll-ticks" aria-hidden="true" />

        {/* Filamento óptico de progreso */}
        <div
          ref={fillRef}
          className="fx-scroll-filament"
          style={{ transform: 'scaleY(0)' }}
          aria-hidden="true"
        />

        {/* Waypoints clicables por sección */}
        {waypoints.map((wp) => (
          <button
            key={wp.id}
            type="button"
            className="fx-scroll-waypoint"
            style={{ top: `${(wp.ratio * 100).toFixed(2)}%` }}
            data-active={activeWaypointId === wp.id ? 'true' : 'false'}
            aria-label={`Ir a ${wp.label}`}
            title={wp.label}
            onClick={(e) => {
              e.stopPropagation()
              scrollToDocumentY(wp.top, false)
            }}
          />
        ))}

        {/* Lupa flotante de telemetría (% + sección) */}
        <div ref={loupeRef} className="fx-scroll-loupe" aria-hidden="true">
          <span ref={pctRef} className="fx-scroll-loupe-pct">
            00%
          </span>
          <span className="fx-scroll-loupe-sep" />
          <span ref={sectionRef} className="fx-scroll-loupe-section">
            Inicio
          </span>
        </div>

        {/* Cápsula arrastrable con grip moleteado y flechas de dirección */}
        <div
          ref={thumbRef}
          role="scrollbar"
          aria-label="Posición de desplazamiento"
          aria-controls="exe-scroll-viewport"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={handleThumbPointerDown}
          onPointerMove={handleThumbPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className="fx-scroll-thumb focus-visible:outline-2 focus-visible:outline-emerald-500 focus-visible:outline-offset-2"
          style={{ height: '48px', transform: 'translate3d(0, 0px, 0)' }}
        >
          <span className="fx-scroll-dir-arrow fx-scroll-dir-up" aria-hidden="true" />
          <span className="fx-scroll-knurl" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="fx-scroll-dir-arrow fx-scroll-dir-down" aria-hidden="true" />
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
          scrollToDocumentY(maxScroll, false)
        }}
        aria-label="Ir al final de la página"
        title="Final"
        className="fx-scroll-rail-cap"
      >
        <ChevronDown className="w-3 h-3" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </aside>
  )
}
