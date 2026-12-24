/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import React, { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import {
  cancelActiveAnchorScroll,
  getGlobalLenis,
  NAVBAR_SCROLL_OFFSET,
  resetScrollToTop,
  resolveAnchorElement,
  scrollToAnchorWithSettle,
  setGlobalLenis,
} from './scrollUtils'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export const ScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname()
  const prevPathnameRef = useRef<string | null>(null)

  // guardrail-ok(useEffect): inicializa Lenis global respetando prefers-reduced-motion y dispositivos táctiles
  useEffect(() => {
    // Respetar preferencia de accesibilidad para movimiento reducido y evitar secuestro de scroll en pantallas táctiles móviles
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return
    }

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      infinite: false,
      allowNestedScroll: true,
      prevent: (node) => {
        if (!node || !(node instanceof HTMLElement)) return false
        return (
          node.dataset.lenisPrevent !== undefined ||
          node.dataset.lenisPreventWheel !== undefined ||
          node.closest('[data-lenis-prevent]') !== null ||
          node.closest('[role="dialog"]') !== null
        )
      },
    })

    setGlobalLenis(lenis)

    let rafId: number
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
      if (getGlobalLenis() === lenis) {
        setGlobalLenis(null)
      }
    }
  }, [])

  // Sincronización pre-paint de scroll al cambiar de ruta o aterrizar con #hash (evita flashes en Inicio y snapshots de ViewTransition)
  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return

    const currentHash = window.location.hash
    const prevPath = prevPathnameRef.current
    prevPathnameRef.current = pathname

    if (currentHash && currentHash.length > 1) {
      const isCrossRouteOrInitialHash = prevPath === null || prevPath !== pathname
      return scrollToAnchorWithSettle(currentHash, {
        offset: NAVBAR_SCROLL_OFFSET,
        immediate: isCrossRouteOrInitialHash,
      })
    }

    if (prevPath !== null && prevPath !== pathname) {
      resetScrollToTop()
    }
    return undefined
  }, [pathname])

  // Delegación universal para clics en anchors (#id o /ruta#id en la misma ruta) y cambios de historial
  // guardrail-ok(useEffect): delega clics en anclas, hashchange y cancela auto-scroll ante scroll manual
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return

    const normalizePath = (p: string) => p.replace(/\/+$/, '') || '/'

    const handleDocumentClick = (e: MouseEvent) => {
      if (e.button !== 0) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

      const targetNode = e.target as Element | null
      const anchor = targetNode?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      if (
        e.defaultPrevented ||
        anchor.target === '_blank' ||
        anchor.hasAttribute('download') ||
        anchor.dataset.customScroll === 'true'
      ) {
        return
      }

      const rawHref = anchor.getAttribute('href')
      if (
        !rawHref ||
        rawHref === '#' ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('javascript:')
      ) {
        return
      }

      let resolved: URL
      try {
        resolved = new URL(rawHref, window.location.origin)
      } catch {
        return
      }

      if (resolved.origin !== window.location.origin || resolved.hash.length <= 1) {
        return
      }

      if (normalizePath(resolved.pathname) === normalizePath(window.location.pathname)) {
        const cleanId = decodeURIComponent(resolved.hash.slice(1)).trim()
        const targetEl = cleanId ? resolveAnchorElement(cleanId) : null
        if (targetEl) {
          if (!e.defaultPrevented) {
            e.preventDefault()
          }
          const nextUrl = resolved.pathname + resolved.search + resolved.hash
          if (
            window.location.pathname + window.location.search + window.location.hash !==
            nextUrl
          ) {
            window.history.pushState(null, '', nextUrl)
            window.dispatchEvent(new Event('hashchange'))
          }
          scrollToAnchorWithSettle(resolved.hash, { offset: NAVBAR_SCROLL_OFFSET })
        }
      }
    }

    const handleHashChange = () => {
      if (window.location.hash && window.location.hash.length > 1) {
        scrollToAnchorWithSettle(window.location.hash, { offset: NAVBAR_SCROLL_OFFSET })
      }
    }

    const handleUserScrollIntent = () => {
      cancelActiveAnchorScroll()
    }

    const handleUserScrollKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return
      }
      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'PageUp' ||
        e.key === 'PageDown' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === ' '
      ) {
        cancelActiveAnchorScroll()
      }
    }

    document.addEventListener('click', handleDocumentClick)
    window.addEventListener('hashchange', handleHashChange)
    window.addEventListener('wheel', handleUserScrollIntent, { passive: true })
    window.addEventListener('touchstart', handleUserScrollIntent, { passive: true })
    window.addEventListener('keydown', handleUserScrollKeyDown, { passive: true })

    return () => {
      document.removeEventListener('click', handleDocumentClick)
      window.removeEventListener('hashchange', handleHashChange)
      window.removeEventListener('wheel', handleUserScrollIntent)
      window.removeEventListener('touchstart', handleUserScrollIntent)
      window.removeEventListener('keydown', handleUserScrollKeyDown)
    }
  }, [])

  return <>{children}</>
}

export default ScrollProvider
