/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * LiquidIslandNavbar: Barra de navegación Dynamic Island de vidrio líquido con spring de ancho,
 * decaimiento de fósforo, CTA magnético, indicador elástico y mega panel.
 */
'use client'

import React, { useEffect, useLayoutEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { ti } from '@/core/i18n/typedT'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
} from 'framer-motion'
import { CyberChevron, CyberBurgerIcon } from '@/components/ui/MagnificentIcons'

import { useNavScroll } from './useNavScroll'
import NavLogo from './NavLogo'
import NavLink from './NavLink'
import MagneticCTA from './MagneticCTA'
import MegaPanel from './MegaPanel'
import SpotlightGlass from './SpotlightGlass'
import LiquidFilter from './LiquidFilter'
import LanguageSwitcher from '../LanguageSwitcher'
import ThemeToggle from '../ThemeToggle'
import {
  cancelActiveAnchorScroll,
  NAVBAR_SCROLL_OFFSET,
  resolveAnchorElement,
  scrollToAnchorWithSettle,
  smoothScrollTo,
} from '@/components/shared/scrollUtils'
import { trackEvent } from '@/core/analytics/trackEvent'

type NavItemId = 'soluciones' | 'linux' | 'casos' | 'planes' | 'contacto'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect
const PILL_SPRING = { type: 'spring' as const, stiffness: 340, damping: 32, mass: 0.75 }
const PILL_FADE = { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const }

export interface LiquidIslandNavbarProps {
  expandOnScrollUp?: boolean
}

export default function LiquidIslandNavbar({
  expandOnScrollUp = false,
}: Readonly<LiquidIslandNavbarProps>) {
  const { t, i18n } = useTranslation()
  const pathname = usePathname()
  const reduceMotion = Boolean(useReducedMotion())

  const { scrollY } = useNavScroll({ expandOnScrollUp })

  // Estados interactivos
  const [megaPanelOpen, setMegaPanelOpen] = useState(false)
  const [hoveredLink, setHoveredLink] = useState<NavItemId | null>(null)
  const [pendingNav, setPendingNav] = useState<{ id: NavItemId; fromPath: string } | null>(null)
  const [contactInView, setContactInView] = useState(false)

  // Scroll-spy de la sección de contacto en Classic (observa todos los candidatos y filtra el nodo visible)
  // guardrail-ok(useEffect): scroll/resize listener for navbar state
  useEffect(() => {
    if (pathname !== '/classic') {
      setContactInView(false)
      return
    }

    const candidates = Array.from(document.querySelectorAll<HTMLElement>('[id="contact"]'))
    if (candidates.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const activeTarget = resolveAnchorElement('contact')
        const matchingEntry = entries.find((entry) => entry.target === activeTarget)
        if (!matchingEntry) return
        const isVisible = Boolean(matchingEntry.isIntersecting)
        setContactInView(isVisible)
        if (isVisible) {
          setPendingNav((prev) => (prev?.id === 'contacto' ? null : prev))
        }
      },
      { rootMargin: '-96px 0px -45% 0px', threshold: 0 }
    )

    for (const candidate of candidates) {
      observer.observe(candidate)
    }
    return () => observer.disconnect()
  }, [pathname])

  // Referencias para accesibilidad, spotlight y cápsula líquida única
  const navRef = useRef<HTMLElement>(null)
  const linksRowRef = useRef<HTMLDivElement>(null)
  const solutionsBtnRef = useRef<HTMLButtonElement>(null)
  const mobileBtnRef = useRef<HTMLButtonElement>(null)
  const navItemRefs = useRef<Partial<Record<NavItemId, HTMLElement | null>>>({})
  const pillControlsRef = useRef<AnimationPlaybackControls[]>([])

  // Spotlight interactivo que sigue al cursor (MotionValues: 0 re-renders)
  const mouseX = useMotionValue(-500)
  const mouseY = useMotionValue(-500)

  // Cápsula deslizante única (MotionValues: 0 re-renders, 0 colisiones de layoutId)
  const pillX = useMotionValue(0)
  const pillWidth = useMotionValue(0)
  const pillOpacity = useMotionValue(0)

  const committedActiveId: NavItemId | null = megaPanelOpen
    ? 'soluciones'
    : pathname === '/classic' && contactInView
      ? 'contacto'
      : pathname === '/soluciones'
        ? 'soluciones'
        : pathname === '/linux'
          ? 'linux'
          : pathname === '/portafolio'
            ? 'casos'
            : pathname === '/precios'
              ? 'planes'
              : null

  const effectivePendingId: NavItemId | null = (() => {
    if (!pendingNav) return null
    if (pendingNav.id === 'contacto') {
      if (pathname === '/classic' && contactInView) return null
      if (pathname !== pendingNav.fromPath && pathname !== '/classic') return null
      return 'contacto'
    }
    return pathname === pendingNav.fromPath ? pendingNav.id : null
  })()

  const activeNavId: NavItemId | null = megaPanelOpen
    ? 'soluciones'
    : (effectivePendingId ?? committedActiveId)
  const highlightedNavId: NavItemId | null = hoveredLink ?? activeNavId

  useIsomorphicLayoutEffect(() => {
    const stopControls = () => {
      for (const ctrl of pillControlsRef.current) {
        ctrl.stop()
      }
      pillControlsRef.current = []
    }

    const syncPill = (instant: boolean) => {
      stopControls()
      if (!highlightedNavId) {
        if (instant || reduceMotion) {
          pillOpacity.jump(0)
          return
        }
        pillControlsRef.current = [animate(pillOpacity, 0, PILL_FADE)]
        return
      }

      const targetEl = navItemRefs.current[highlightedNavId]
      if (!targetEl) {
        pillOpacity.jump(0)
        return
      }

      const nextX = targetEl.offsetLeft
      const nextW = targetEl.offsetWidth
      const wasHidden = pillOpacity.get() <= 0.06

      if (instant || reduceMotion || wasHidden) {
        pillX.jump(nextX)
        pillWidth.jump(nextW)
        if (instant || reduceMotion) {
          pillOpacity.jump(1)
          return
        }
        pillControlsRef.current = [animate(pillOpacity, 1, PILL_FADE)]
        return
      }

      pillControlsRef.current = [
        animate(pillX, nextX, PILL_SPRING),
        animate(pillWidth, nextW, PILL_SPRING),
        animate(pillOpacity, 1, PILL_FADE),
      ]
    }

    syncPill(false)

    const row = linksRowRef.current
    if (!row || typeof ResizeObserver === 'undefined') {
      return stopControls
    }

    const observer = new ResizeObserver(() => syncPill(true))
    observer.observe(row)

    return () => {
      observer.disconnect()
      stopControls()
    }
  }, [highlightedNavId, reduceMotion, i18n.language, pillX, pillWidth, pillOpacity])

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion || !navRef.current) return
    const rect = navRef.current.getBoundingClientRect()
    mouseX.set(e.clientX - rect.left)
    mouseY.set(e.clientY - rect.top)
  }

  const handleMouseLeave = () => {
    mouseX.set(-500)
    mouseY.set(-500)
    setHoveredLink(null)
  }

  const handleLinksBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setHoveredLink(null)
    }
  }

  // Previene keys crudas si falta la traducción
  const getNavLabel = (key: string, fallback: string): string => {
    const resolved = ti(t, key)
    return resolved && resolved !== key ? resolved : fallback
  }

  return (
    <>
      {/* 1. Inyección del filtro SVG de refracción líquida en el DOM */}
      <LiquidFilter />

      {/* 2. Header fijo con stacking coordinado (z-50) y libre paso de clics en márgenes */}
      <header
        className="fixed top-3 inset-x-0 z-50 flex flex-col items-center px-2.5 sm:px-4 pointer-events-none select-none"
        style={{ top: 12, viewTransitionName: 'site-header' }}
      >
        {/* MICRO-AURA PERIMETRAL SOBRIA DE ALTA INGENIERIA */}
        <div
          className="pointer-events-none absolute -inset-1 rounded-full bg-cyan-500/10 blur-xl -z-20 opacity-40"
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            left: 0,
            right: 0,
            transform: 'translateZ(0)',
          }}
        />

        <motion.nav
          ref={navRef}
          role="navigation"
          aria-label={getNavLabel('nav.aria_main_nav', 'Navegación principal')}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="relative pointer-events-auto w-full max-w-7xl mx-auto h-13 md:h-14.5 rounded-full border border-slate-200/90 dark:border-cyan-400/30 bg-white/90 dark:bg-[#0c1224]/90 backdrop-blur-xl shadow-lg shadow-slate-900/5 dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.6),0_0_16px_rgba(6,182,212,0.1)] flex items-center justify-between px-2.5 sm:px-5 gap-1 sm:gap-2 transition-colors duration-200 hover:border-slate-300 dark:hover:border-cyan-400/60"
        >
          {/* Spotlight dinámico sobre el cristal (contenido en su propio overflow-hidden) */}
          {!reduceMotion && (
            <div className="pointer-events-none absolute inset-0 rounded-full overflow-hidden z-0">
              <SpotlightGlass mouseX={mouseX} mouseY={mouseY} />
            </div>
          )}

          {/* IZQUIERDA: Logo interactivo con Phosphor Decay */}
          <div className="flex items-center min-w-0">
            <Link
              href="/classic"
              onClick={(e) => {
                setMegaPanelOpen(false)
                setPendingNav(null)
                if (pathname === '/classic' || pathname === '/' || pathname === '') {
                  e.preventDefault()
                  cancelActiveAnchorScroll({ stopInFlight: false })
                  if (window.location.hash) {
                    window.history.replaceState(
                      null,
                      '',
                      `${window.location.pathname}${window.location.search}`
                    )
                  }
                  smoothScrollTo(0, 0)
                }
              }}
              className="outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-full min-w-11 min-h-11 flex items-center justify-center active:scale-95 transition-transform"
            >
              <span className="sr-only">{getNavLabel('nav.inicio', 'Inicio')}</span>
              <span aria-hidden="true">
                <NavLogo scrollY={scrollY} isCompact={false} reduceMotion={reduceMotion} />
              </span>
            </Link>
          </div>

          {/* CENTRO: Links de navegación con cápsula deslizante única */}
          <div className="hidden lg:flex items-center justify-center min-w-0">
            <div
              ref={linksRowRef}
              onMouseLeave={() => setHoveredLink(null)}
              onBlur={handleLinksBlur}
              className="relative flex items-center gap-0.5 xl:gap-1.5"
            >
              {/* Cápsula líquida única (sin peleas de layoutId ni parpadeo en huecos) */}
              <motion.span
                aria-hidden="true"
                style={{ x: pillX, width: pillWidth, opacity: pillOpacity }}
                className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-cyan-500/12 dark:bg-cyan-400/[0.12] border border-cyan-500/25 dark:border-cyan-400/25 shadow-[0_0_14px_rgba(34,211,238,0.12)] -z-10"
              />

              {/* Botón trigger del Mega Panel de Soluciones */}
              <div className="relative">
                <button
                  ref={(el) => {
                    solutionsBtnRef.current = el
                    navItemRefs.current.soluciones = el
                  }}
                  type="button"
                  onClick={() => setMegaPanelOpen((prev) => !prev)}
                  onMouseEnter={() => setHoveredLink('soluciones')}
                  onFocus={() => setHoveredLink('soluciones')}
                  aria-expanded={megaPanelOpen}
                  aria-controls="mega-panel-palette"
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full select-none transition-colors duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 cursor-pointer ${
                    highlightedNavId === 'soluciones'
                      ? 'text-cyan-600 dark:text-cyan-300'
                      : activeNavId === 'soluciones'
                        ? 'text-cyan-700/85 dark:text-cyan-300/85'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <span className="whitespace-nowrap">
                    {getNavLabel('nav.soluciones', 'Soluciones')}
                  </span>
                  <CyberChevron isOpen={megaPanelOpen} size={14} className="text-cyan-400" />
                </button>
              </div>

              {/* Servicios Linux Empresariales */}
              <NavLink
                href="/linux"
                label={getNavLabel('nav.linux', 'Linux')}
                isActive={activeNavId === 'linux'}
                isHovered={hoveredLink === 'linux'}
                isHighlighted={highlightedNavId === 'linux'}
                disableInternalBlob
                linkRef={(el) => {
                  navItemRefs.current.linux = el
                }}
                onHover={() => setHoveredLink('linux')}
                onClick={() => {
                  setMegaPanelOpen(false)
                  if (pathname !== '/linux') {
                    setPendingNav({ id: 'linux', fromPath: pathname || '/' })
                  }
                }}
              />

              {/* Casos / Portafolio */}
              <NavLink
                href="/portafolio"
                label={getNavLabel('nav.casos', 'Casos de Éxito')}
                isActive={activeNavId === 'casos'}
                isHovered={hoveredLink === 'casos'}
                isHighlighted={highlightedNavId === 'casos'}
                disableInternalBlob
                linkRef={(el) => {
                  navItemRefs.current.casos = el
                }}
                onHover={() => setHoveredLink('casos')}
                onClick={() => {
                  setMegaPanelOpen(false)
                  if (pathname !== '/portafolio') {
                    setPendingNav({ id: 'casos', fromPath: pathname || '/' })
                  }
                }}
              />

              {/* Planes / Precios */}
              <NavLink
                href="/precios"
                label={getNavLabel('nav.planes', 'Planes')}
                isActive={activeNavId === 'planes'}
                isHovered={hoveredLink === 'planes'}
                isHighlighted={highlightedNavId === 'planes'}
                disableInternalBlob
                linkRef={(el) => {
                  navItemRefs.current.planes = el
                }}
                onHover={() => setHoveredLink('planes')}
                onClick={() => {
                  setMegaPanelOpen(false)
                  if (pathname !== '/precios') {
                    setPendingNav({ id: 'planes', fromPath: pathname || '/' })
                  }
                  trackEvent('pricing_plan_clicked', { source: 'navbar' })
                }}
              />

              {/* Contacto directo */}
              <NavLink
                href="/classic#contact"
                scroll={false}
                label={getNavLabel('nav.contacto', 'Contacto')}
                isActive={activeNavId === 'contacto'}
                ariaCurrent="location"
                isHovered={hoveredLink === 'contacto'}
                isHighlighted={highlightedNavId === 'contacto'}
                disableInternalBlob
                linkRef={(el) => {
                  navItemRefs.current.contacto = el
                }}
                onHover={() => setHoveredLink('contacto')}
                onClick={(e) => {
                  setMegaPanelOpen(false)
                  setPendingNav({ id: 'contacto', fromPath: pathname || '/' })
                  trackEvent('hero_cta_contact_clicked', { source: 'navbar' })
                  if (resolveAnchorElement('contact')) {
                    e.preventDefault()
                    const nextUrl = `${window.location.pathname}${window.location.search}#contact`
                    if (
                      window.location.pathname + window.location.search + window.location.hash !==
                      nextUrl
                    ) {
                      window.history.pushState(null, '', nextUrl)
                    }
                    scrollToAnchorWithSettle('#contact', { offset: NAVBAR_SCROLL_OFFSET })
                  }
                }}
              />
            </div>
          </div>

          {/* DERECHA: Badge de Disponibilidad + Idioma + Tema + Menú + CTA Dominante */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Disponibilidad en tiempo real (visible solo en 2xl para no comprimir la barra) */}
            <div className="hidden 2xl:flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-slate-950/[0.03] dark:bg-white/[0.04] border border-slate-900/[0.1] dark:border-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] text-[9px] font-mono font-semibold tracking-[0.1em] text-slate-700 dark:text-slate-200 select-none shrink-0">
              <span
                aria-hidden="true"
                className="w-[2.5px] h-2.5 rounded-[1px] bg-amber-500 dark:bg-amber-400 shrink-0"
              />
              <span className="whitespace-nowrap">
                {getNavLabel('nav.disponible_badge', 'NO DISPONIBLE HASTA MARZO · Q1 2027')}
              </span>
            </div>

            {/* Selector de idioma */}
            <div className="flex items-center">
              <LanguageSwitcher />
            </div>

            {/* Selector de tema (visible en móvil y desktop sin desbordar) */}
            <div className="flex items-center">
              <ThemeToggle />
            </div>

            {/* Botón de Menú rápido en mobile/tablet para desplegar MegaPanel */}
            <button
              ref={mobileBtnRef}
              type="button"
              onClick={() => setMegaPanelOpen((prev) => !prev)}
              aria-expanded={megaPanelOpen}
              aria-controls="mega-panel-palette"
              aria-label={
                megaPanelOpen
                  ? getNavLabel('nav.aria_close_menu', 'Cerrar menú')
                  : getNavLabel('nav.aria_open_menu', 'Abrir menú de navegación')
              }
              className="w-10 h-10 sm:w-9 sm:h-9 shrink-0 flex lg:hidden items-center justify-center rounded-full border border-cyan-500/30 dark:border-cyan-400/35 bg-cyan-500/5 hover:bg-cyan-500/15 hover:border-cyan-400/60 transition-colors cursor-pointer"
            >
              <CyberBurgerIcon isOpen={megaPanelOpen} size={17} />
            </button>

            {/* CTA único dominante (en mobile vive en MobileBottomNav para evitar desborde horizontal) */}
            <div className="hidden md:block">
              <MagneticCTA
                label={getNavLabel('nav.cotiza_tu_web', 'Cotizá tu web')}
                href="/cotizador"
                onClick={() => {
                  setMegaPanelOpen(false)
                  setPendingNav(null)
                  trackEvent('cotizador_plan_selected', { source: 'navbar_magnetic_cta' })
                }}
              />
            </div>
          </div>
        </motion.nav>
      </header>

      {/* 3. Mega Panel desplegable que nace de la píldora con clip-path animado */}
      <MegaPanel
        isOpen={megaPanelOpen}
        onClose={() => setMegaPanelOpen(false)}
        anchorRef={solutionsBtnRef}
        mobileAnchorRef={mobileBtnRef}
      />
    </>
  )
}
