/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * LiquidIslandNavbar: Barra de navegación Dynamic Island de vidrio líquido con spring de ancho,
 * decaimiento de fósforo, CTA magnético, indicador elástico y mega panel.
 */
'use client'

import React, { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { ti } from '@/core/i18n/typedT'
import { motion, useMotionValue, useReducedMotion } from 'framer-motion'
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

export interface LiquidIslandNavbarProps {
  expandOnScrollUp?: boolean
}

export default function LiquidIslandNavbar({
  expandOnScrollUp = false,
}: Readonly<LiquidIslandNavbarProps>) {
  const { t } = useTranslation()
  const pathname = usePathname()
  const reduceMotion = Boolean(useReducedMotion())

  const { scrollY } = useNavScroll({ expandOnScrollUp })

  // Estados interactivos
  const [megaPanelOpen, setMegaPanelOpen] = useState(false)
  const [hoveredLink, setHoveredLink] = useState<string | null>(null)
  const [contactInView, setContactInView] = useState(false)

  // Scroll-spy de la sección de contacto en Classic
  // guardrail-ok(useEffect): scroll/resize listener for navbar state
  useEffect(() => {
    if (pathname !== '/classic') {
      setContactInView(false)
      return
    }

    const target = resolveAnchorElement('contact')
    if (!target) return

    const observer = new IntersectionObserver(
      (entries) => setContactInView(Boolean(entries[0]?.isIntersecting)),
      { rootMargin: '-96px 0px -45% 0px', threshold: 0 }
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [pathname])

  // Referencias para accesibilidad y spotlight
  const navRef = useRef<HTMLElement>(null)
  const solutionsBtnRef = useRef<HTMLButtonElement>(null)
  const mobileBtnRef = useRef<HTMLButtonElement>(null)

  // Spotlight interactivo que sigue al cursor (MotionValues: 0 re-renders)
  const mouseX = useMotionValue(-500)
  const mouseY = useMotionValue(-500)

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

          {/* CENTRO: Links de navegación (estables y continuos en desktop lg:flex) */}
          <div className="hidden lg:flex items-center justify-center min-w-0">
            <div className="flex items-center gap-0.5 xl:gap-1.5">
              {/* Botón trigger del Mega Panel de Soluciones */}
              <div className="relative">
                <button
                  ref={solutionsBtnRef}
                  type="button"
                  onClick={() => setMegaPanelOpen((prev) => !prev)}
                  onMouseEnter={() => setHoveredLink('soluciones')}
                  onMouseLeave={() => setHoveredLink(null)}
                  aria-expanded={megaPanelOpen}
                  aria-controls="mega-panel-palette"
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 cursor-pointer ${
                    megaPanelOpen || hoveredLink === 'soluciones' || pathname === '/soluciones'
                      ? 'text-cyan-600 dark:text-cyan-300 font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {/* Blob compartido layoutId="nav-blob" */}
                  {(hoveredLink === 'soluciones' ||
                    megaPanelOpen ||
                    pathname === '/soluciones') && (
                    <motion.span
                      {...(!reduceMotion ? { layoutId: 'nav-blob' } : {})}
                      className="pointer-events-none absolute inset-0 rounded-full bg-cyan-500/10 dark:bg-white/10 border border-cyan-500/25 dark:border-cyan-400/20 shadow-xs -z-10"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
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
                isActive={pathname === '/linux'}
                isHovered={hoveredLink === 'linux'}
                onHover={() => setHoveredLink('linux')}
                onLeave={() => setHoveredLink(null)}
                onClick={() => setMegaPanelOpen(false)}
              />

              {/* Casos / Portafolio */}
              <NavLink
                href="/portafolio"
                label={getNavLabel('nav.casos', 'Casos de Éxito')}
                isActive={pathname === '/portafolio'}
                isHovered={hoveredLink === 'casos'}
                onHover={() => setHoveredLink('casos')}
                onLeave={() => setHoveredLink(null)}
                onClick={() => setMegaPanelOpen(false)}
              />

              {/* Planes / Precios */}
              <NavLink
                href="/precios"
                label={getNavLabel('nav.planes', 'Planes')}
                isActive={pathname === '/precios'}
                isHovered={hoveredLink === 'planes'}
                onHover={() => setHoveredLink('planes')}
                onLeave={() => setHoveredLink(null)}
                onClick={() => {
                  setMegaPanelOpen(false)
                  trackEvent('pricing_plan_clicked', { source: 'navbar' })
                }}
              />

              {/* Contacto directo */}
              <NavLink
                href="/classic#contact"
                label={getNavLabel('nav.contacto', 'Contacto')}
                isActive={contactInView}
                ariaCurrent="location"
                isHovered={hoveredLink === 'contacto'}
                onHover={() => setHoveredLink('contacto')}
                onLeave={() => setHoveredLink(null)}
                onClick={(e) => {
                  setMegaPanelOpen(false)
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
