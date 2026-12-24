/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import type Lenis from 'lenis'

export const NAVBAR_SCROLL_OFFSET = -92
export const HASH_SCROLL_DURATION = 0.85

let globalLenis: Lenis | null = null
let activeAnchorScrollCleanup: ((stopInFlight?: boolean) => void) | null = null

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function setGlobalLenis(instance: Lenis | null) {
  globalLenis = instance
}

export function getGlobalLenis() {
  return globalLenis
}

export function cancelActiveAnchorScroll(options?: { stopInFlight?: boolean }): void {
  const stopInFlight = options?.stopInFlight ?? true
  activeAnchorScrollCleanup?.(stopInFlight)
  activeAnchorScrollCleanup = null
}

export function resetScrollToTop() {
  cancelActiveAnchorScroll({ stopInFlight: false })
  if (typeof window !== 'undefined') {
    window.scrollTo(0, 0)
  }
  globalLenis?.scrollTo(0, { immediate: true, force: true })
}

export function navigateToSection(
  targetId: string,
  options?: {
    offset?: number
  }
) {
  const cleanId = targetId.replace(/^#/, '')
  const el = document.getElementById(cleanId)
  if (!el) {
    if (typeof window !== 'undefined') {
      window.location.href = '/classic#' + cleanId
    }
    return false
  }

  const offset = options?.offset ?? 72
  const elementPosition = el.getBoundingClientRect().top
  const offsetPosition = elementPosition + window.pageYOffset - offset

  if (globalLenis) {
    globalLenis.scrollTo(offsetPosition, { duration: 0.65 })
  } else {
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' })
  }

  return true
}

export function scrollToElement(
  target: string | HTMLElement,
  options?: Parameters<Lenis['scrollTo']>[1]
) {
  if (globalLenis) {
    globalLenis.scrollTo(target, { duration: 0.65, ...options })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    el?.scrollIntoView({ behavior: 'smooth' })
  }
}

/**
 * Obtiene todas las secciones principales identificables en la página
 */
export function getLandingSections(): HTMLElement[] {
  if (typeof document === 'undefined') return []
  return Array.from(document.querySelectorAll<HTMLElement>('main section[id], section[id]'))
}

/**
 * Navega suavemente a la siguiente o anterior sección usando Lenis o scroll nativo
 */
export function navigateSection(direction: 1 | -1, offset = 80) {
  const sections = getLandingSections()
  if (sections.length === 0) return

  const currentScrollY = window.scrollY
  let currentIndex = 0
  let minDistance = Infinity

  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i]
    if (!sec) continue
    const top = sec.offsetTop - offset
    const dist = Math.abs(currentScrollY - top)
    if (dist < minDistance) {
      minDistance = dist
      currentIndex = i
    }
  }

  const nextIndex = Math.min(Math.max(currentIndex + direction, 0), sections.length - 1)
  const targetSection = sections[nextIndex]
  if (targetSection) {
    const targetTop = Math.max(0, targetSection.offsetTop - offset)
    if (globalLenis) {
      globalLenis.scrollTo(targetTop, { duration: 0.75 })
    } else {
      window.scrollTo({ top: targetTop, behavior: 'smooth' })
    }
  }
}

export function resolveAnchorElement(rawSelectorOrId: string): HTMLElement | null {
  if (typeof document === 'undefined') return null
  const idOnly = rawSelectorOrId.replace(/^#/, '').trim()
  if (!idOnly) return null

  const cleanSelector = `#${idOnly}`
  const primary =
    typeof document.querySelector === 'function'
      ? (document.querySelector(cleanSelector) as HTMLElement | null)
      : null

  if (primary) {
    const rect =
      typeof primary.getBoundingClientRect === 'function' ? primary.getBoundingClientRect() : null
    if (!rect || rect.height !== 0) {
      return primary
    }
  }

  if (typeof document.querySelectorAll === 'function') {
    const candidates = document.querySelectorAll<HTMLElement>(
      `[id="${idOnly}"], [data-anchor="${idOnly}"]`
    )
    for (const candidate of Array.from(candidates)) {
      const rect = candidate.getBoundingClientRect()
      if (rect.height > 0) {
        return candidate
      }
    }
  }

  return primary
}

export function scrollToElementWithOffset(
  el: HTMLElement,
  offset = NAVBAR_SCROLL_OFFSET,
  duration = HASH_SCROLL_DURATION,
  onComplete?: () => void,
  options?: { immediate?: boolean }
): ReturnType<typeof setTimeout> | null {
  if (typeof window === 'undefined') return null
  const top = Math.max(0, el.getBoundingClientRect().top + (window.scrollY || 0) + offset)
  const immediate = Boolean(options?.immediate) || prefersReducedMotion()

  if (immediate) {
    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, top)
    }
    if (globalLenis) {
      globalLenis.scrollTo(top, { immediate: true, force: true })
    }
    if (onComplete) {
      return setTimeout(onComplete, 0)
    }
    return null
  }

  if (globalLenis) {
    globalLenis.scrollTo(top, { duration, ...(onComplete ? { onComplete } : {}) })
    return null
  }

  window.scrollTo({ top, behavior: 'smooth' })
  if (onComplete) {
    return setTimeout(onComplete, (duration + 0.12) * 1000)
  }
  return null
}

export function scrollToAnchorWithSettle(
  rawHash: string,
  options?: { offset?: number; duration?: number; immediate?: boolean }
): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}
  let cleanId = ''
  try {
    cleanId = decodeURIComponent(rawHash.replace(/^#/, '')).trim()
  } catch {
    cleanId = rawHash.replace(/^#/, '').trim()
  }
  if (!cleanId) return () => {}

  const offset = options?.offset ?? NAVBAR_SCROLL_OFFSET
  const duration = options?.duration ?? HASH_SCROLL_DURATION
  const immediate = Boolean(options?.immediate)

  activeAnchorScrollCleanup?.(false)

  let cancelled = false
  let hasStartedScroll = false
  let attempts = 0
  let timerId: ReturnType<typeof setTimeout> | null = null
  let settleTimerId: ReturnType<typeof setTimeout> | null = null
  let fallbackCompleteTimerId: ReturnType<typeof setTimeout> | null = null
  let rafId: number | null = null

  const stopActiveScroll = () => {
    if (globalLenis) {
      if (typeof globalLenis.stop === 'function' && typeof globalLenis.start === 'function') {
        globalLenis.stop()
        globalLenis.start()
      }
      return
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: window.scrollY || 0, left: window.scrollX || 0, behavior: 'auto' })
    }
  }

  const cleanup = (stopInFlight = true) => {
    if (cancelled) return
    cancelled = true
    if (timerId !== null) clearTimeout(timerId)
    if (settleTimerId !== null) clearTimeout(settleTimerId)
    if (fallbackCompleteTimerId !== null) clearTimeout(fallbackCompleteTimerId)
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
    }
    if (stopInFlight && hasStartedScroll) {
      stopActiveScroll()
    }
    if (activeAnchorScrollCleanup === cleanup) {
      activeAnchorScrollCleanup = null
    }
  }

  activeAnchorScrollCleanup = cleanup

  const isPinnedAtBottom = (settledTop: number) => {
    const scrollHeight = document.documentElement?.scrollHeight ?? 0
    const viewportHeight = window.innerHeight || 0
    return (
      scrollHeight > 0 &&
      viewportHeight > 0 &&
      (window.scrollY || 0) + viewportHeight >= scrollHeight - 2 &&
      settledTop > -offset
    )
  }

  const positionImmediately = (target: HTMLElement) => {
    if (cancelled) return
    hasStartedScroll = true
    scrollToElementWithOffset(target, offset, 0, undefined, { immediate: true })
    settleTimerId = setTimeout(() => {
      if (cancelled) return
      const settled = resolveAnchorElement(cleanId)
      if (settled && settled.getBoundingClientRect().height > 0) {
        const settledTop = settled.getBoundingClientRect().top
        if (!isPinnedAtBottom(settledTop) && Math.abs(settledTop + offset) > 12) {
          scrollToElementWithOffset(settled, offset, 0, undefined, { immediate: true })
        }
      }
      if (activeAnchorScrollCleanup === cleanup) {
        activeAnchorScrollCleanup = null
      }
    }, 80)
  }

  const runScroll = () => {
    if (cancelled) return
    const target = resolveAnchorElement(cleanId)
    if (target && target.getBoundingClientRect().height > 0) {
      if (immediate) {
        positionImmediately(target)
        return
      }

      const execute = () => {
        if (cancelled) return
        hasStartedScroll = true
        fallbackCompleteTimerId = scrollToElementWithOffset(target, offset, duration, () => {
          if (cancelled) return
          settleTimerId = setTimeout(() => {
            if (cancelled) return
            const settled = resolveAnchorElement(cleanId)
            if (settled && settled.getBoundingClientRect().height > 0) {
              const settledTop = settled.getBoundingClientRect().top
              if (!isPinnedAtBottom(settledTop) && Math.abs(settledTop + offset) > 16) {
                fallbackCompleteTimerId = scrollToElementWithOffset(settled, offset, 0.45, () => {
                  if (activeAnchorScrollCleanup === cleanup) {
                    activeAnchorScrollCleanup = null
                  }
                })
                return
              }
            }
            if (activeAnchorScrollCleanup === cleanup) {
              activeAnchorScrollCleanup = null
            }
          }, 60)
        })
      }

      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(execute)
      } else {
        execute()
      }
      return
    }

    attempts += 1
    if (attempts < 35) {
      timerId = setTimeout(runScroll, immediate ? 32 : 80)
    }
  }

  if (immediate) {
    runScroll()
  } else {
    timerId = setTimeout(runScroll, 30)
  }
  return () => cleanup(true)
}

/**
 * Navegación suave universal de alta ingeniería con compensación exacta de offset para el Navbar
 * Por defecto offset = -88px para despejar el LiquidIslandNavbar.
 */
export function smoothScrollTo(targetSelectorOrY: string | number, offset = -88) {
  if (typeof window === 'undefined') return

  cancelActiveAnchorScroll({ stopInFlight: false })
  const reduced = prefersReducedMotion()

  if (typeof targetSelectorOrY === 'number') {
    if (globalLenis) {
      globalLenis.scrollTo(
        targetSelectorOrY,
        reduced ? { offset, immediate: true } : { offset, duration: 0.85 }
      )
    } else {
      window.scrollTo({
        top: Math.max(0, targetSelectorOrY + offset),
        behavior: reduced ? 'auto' : 'smooth',
      })
    }
    return
  }

  const cleanId = targetSelectorOrY.startsWith('#') ? targetSelectorOrY : `#${targetSelectorOrY}`
  const el = resolveAnchorElement(cleanId)

  if (el) {
    const top = el.getBoundingClientRect().top + (window.scrollY || 0) + offset
    if (globalLenis) {
      globalLenis.scrollTo(Math.max(0, top), reduced ? { immediate: true } : { duration: 0.85 })
    } else {
      window.scrollTo({
        top: Math.max(0, top),
        behavior: reduced ? 'auto' : 'smooth',
      })
    }
  } else {
    window.location.href = '/classic' + cleanId
  }
}
