/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * MegaPanel: Paleta de navegación minimalista con estructura matricial, teclado y contraste de instrumento.
 */
'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'framer-motion'
import {
  ArrowUpRight,
  Calendar,
  UtensilsCrossed,
  Shirt,
  Trophy,
  Calculator,
  ShoppingBag,
  Terminal,
  MessageCircle,
  Search,
  Layers,
  LayoutDashboard,
  X,
  type LucideIcon,
} from 'lucide-react'
import LanguageSwitcher from '../LanguageSwitcher'
import ThemeToggle from '../ThemeToggle'
import { CLOSE_MEGA_PANEL_EVENT, requestOpenCommandPalette } from '../commandPaletteBus'
import { getWhatsAppUrl } from '@/core/utils/whatsappUtils'
import {
  NAVBAR_SCROLL_OFFSET,
  resolveAnchorElement,
  scrollToAnchorWithSettle,
} from '@/components/shared/scrollUtils'

export interface MegaPanelProps {
  isOpen: boolean
  onClose: () => void
  anchorRef?: React.RefObject<HTMLElement | null>
  mobileAnchorRef?: React.RefObject<HTMLElement | null>
}

interface PaletteItem {
  id: string
  shortcutNumber: number
  href: string
  label: string
  detail: string
  techFact: string
  icon: LucideIcon
  category: 'rubro' | 'action'
}

function formatSectionHeading(rawHeading: string): string {
  return rawHeading.replace(/^\/\/\s*/, '')
}

function formatIndex(shortcutNumber: number): string {
  return String(shortcutNumber).padStart(2, '0')
}

export default function MegaPanel({
  isOpen,
  onClose,
  anchorRef,
  mobileAnchorRef,
}: Readonly<MegaPanelProps>) {
  const { t } = useTranslation()
  const router = useRouter()
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const skipFocusRestoreRef = useRef(false)
  const reduceMotion = Boolean(useReducedMotion())

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [shortcutKey, setShortcutKey] = useState('Ctrl K')
  const [isAvailableNow, setIsAvailableNow] = useState(true)

  const localizedPaletteItems: PaletteItem[] = useMemo(
    () => [
      {
        id: 'peluqueria',
        shortcutNumber: 1,
        href: '/soluciones#peluqueria',
        label: t('megapanel.item_1_label'),
        detail: t('megapanel.item_1_detail'),
        techFact: 'Turnos 24/7 · Avisos por WhatsApp',
        icon: Calendar,
        category: 'rubro',
      },
      {
        id: 'gastronomia',
        shortcutNumber: 2,
        href: '/soluciones#panaderia',
        label: t('megapanel.item_2_label'),
        detail: t('megapanel.item_2_detail'),
        techFact: 'Pedidos rápidos · Funciona sin internet',
        icon: UtensilsCrossed,
        category: 'rubro',
      },
      {
        id: 'indumentaria',
        shortcutNumber: 3,
        href: '/soluciones#indumentaria',
        label: t('megapanel.item_3_label'),
        detail: t('megapanel.item_3_detail'),
        techFact: '0% comisión · Talles, stock y cobro directo',
        icon: Shirt,
        category: 'rubro',
      },
      {
        id: 'canchas',
        shortcutNumber: 4,
        href: '/soluciones#canchas',
        label: t('megapanel.item_4_label'),
        detail: t('megapanel.item_4_detail'),
        techFact: 'Reservas con seña · Cero turnos pisados',
        icon: Trophy,
        category: 'rubro',
      },
      {
        id: 'linux-pos',
        shortcutNumber: 5,
        href: '/linux',
        label: t('megapanel.item_7_label'),
        detail: t('megapanel.item_7_detail'),
        techFact: 'Revive PCs de caja · $0 en licencias',
        icon: Terminal,
        category: 'rubro',
      },
      {
        id: 'cotizador',
        shortcutNumber: 6,
        href: '/cotizador',
        label: t('megapanel.item_5_label'),
        detail: t('megapanel.item_5_detail'),
        techFact: 'Presupuesto claro en 30 seg · Sin vueltas',
        icon: Calculator,
        category: 'action',
      },
      {
        id: 'tienda',
        shortcutNumber: 7,
        href: '/tienda',
        label: t('megapanel.item_abonos_label'),
        detail: t('megapanel.item_abonos_detail'),
        techFact: 'Soporte opcional · Backups y acompañamiento',
        icon: ShoppingBag,
        category: 'action',
      },
    ],
    [t]
  )

  // Detectar SO para ⌘K vs Ctrl K y horario laboral de Rosario (Lunes a Viernes 09:00 - 19:00)
  // guardrail-ok(useEffect): read client platform shortcut label and Argentina business hours
  useEffect(() => {
    if (typeof window === 'undefined') return
    const isMac = /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform || navigator.userAgent)
    setShortcutKey(isMac ? '⌘K' : 'Ctrl K')

    try {
      const now = new Date()
      const formatter = new Intl.DateTimeFormat('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        hour: 'numeric',
        hour12: false,
        weekday: 'short',
      })
      const parts = formatter.formatToParts(now)
      const hourPart = parts.find((p) => p.type === 'hour')
      const weekdayPart = parts.find((p) => p.type === 'weekday')
      const hour = hourPart ? Number.parseInt(hourPart.value, 10) : 14
      const weekday = weekdayPart?.value?.toLowerCase() || ''

      const isWeekend =
        weekday.startsWith('sáb') ||
        weekday.startsWith('dom') ||
        weekday.startsWith('sat') ||
        weekday.startsWith('sun')
      const isWorkingHour = hour >= 9 && hour < 19

      setIsAvailableNow(!isWeekend && isWorkingHour)
    } catch {
      // Fallback seguro
    }
  }, [])

  // Cerrar MegaPanel si se abre la paleta global CommandPalette
  // guardrail-ok(useEffect): subscribe to external closeMegaPanel DOM event
  useEffect(() => {
    const handleCloseEvent = () => {
      skipFocusRestoreRef.current = true
      onClose()
    }
    window.addEventListener(CLOSE_MEGA_PANEL_EVENT, handleCloseEvent)
    return () => window.removeEventListener(CLOSE_MEGA_PANEL_EVENT, handleCloseEvent)
  }, [onClose])

  // Navegación unificada que soporta #hash tanto en la misma página como entre rutas
  const navigateToTarget = React.useCallback(
    (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => {
      const normalizePath = (p: string) => p.replace(/\/+$/, '') || '/'
      const hashIdx = href.indexOf('#')

      if (hashIdx !== -1 && typeof window !== 'undefined') {
        const targetPath = normalizePath(href.slice(0, hashIdx) || '/')
        const targetHash = href.slice(hashIdx)
        const currentPath = normalizePath(window.location.pathname)

        const canScrollInPlace =
          (targetPath === currentPath && Boolean(resolveAnchorElement(targetHash))) ||
          (targetHash === '#contact' && Boolean(resolveAnchorElement('contact')))

        if (canScrollInPlace) {
          e?.preventDefault()
          skipFocusRestoreRef.current = true
          onClose()
          const nextUrl = `${window.location.pathname}${window.location.search}${targetHash}`
          if (
            window.location.pathname + window.location.search + window.location.hash !==
            nextUrl
          ) {
            window.history.pushState(null, '', nextUrl)
          }
          window.dispatchEvent(new Event('hashchange'))
          scrollToAnchorWithSettle(targetHash, { offset: NAVBAR_SCROLL_OFFSET })
          return
        }
      }

      skipFocusRestoreRef.current = true
      onClose()
      if (!e) {
        router.push(href, { scroll: !href.includes('#') })
      }
    },
    [onClose, router]
  )

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return localizedPaletteItems
    const q = searchQuery.toLowerCase().trim()
    return localizedPaletteItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.techFact.toLowerCase().includes(q)
    )
  }, [searchQuery, localizedPaletteItems])

  // Reset del foco e índice al abrir (solo auto-enfoca en desktop para no abrir el teclado virtual móvil)
  // guardrail-ok(useEffect): manage dialog focus and restore previously focused element
  useEffect(() => {
    if (!isOpen) return

    skipFocusRestoreRef.current = false
    const previouslyFocused = document.activeElement as HTMLElement | null
    setSearchQuery('')
    setSelectedIndex(0)

    let timer: ReturnType<typeof setTimeout> | undefined
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
    }

    return () => {
      if (timer) clearTimeout(timer)
      const shouldSkipRestore = skipFocusRestoreRef.current
      skipFocusRestoreRef.current = false
      if (!shouldSkipRestore && previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true })
      }
    }
  }, [isOpen])

  // Navegación por teclado completa (↑↓, ↵, Esc, Tab trap, 1-7) y cierre por clic externo
  // guardrail-ok(useEffect): keyboard navigation, focus trap, and outside click listeners for dialog
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key === 'Tab') {
        const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        if (!focusables || focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
        return
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setSelectedIndex((prev) => (filteredItems.length ? (prev + 1) % filteredItems.length : 0))
        return
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setSelectedIndex((prev) =>
          filteredItems.length ? (prev - 1 + filteredItems.length) % filteredItems.length : 0
        )
        return
      }

      if (event.key === 'Enter') {
        const item = filteredItems[selectedIndex]
        if (item) {
          event.preventDefault()
          navigateToTarget(item.href)
          return
        }
      }

      const isInputActive = document.activeElement === inputRef.current
      if (event.key >= '1' && event.key <= '7' && (!isInputActive || searchQuery === '')) {
        const shortcutNumber = Number.parseInt(event.key, 10)
        const target = localizedPaletteItems.find((item) => item.shortcutNumber === shortcutNumber)
        if (target) {
          event.preventDefault()
          navigateToTarget(target.href)
        }
      }
    }

    function handleOutsideClick(event: MouseEvent | TouchEvent) {
      const target = event.target as Node
      if (panelRef.current && !panelRef.current.contains(target)) {
        if (anchorRef?.current?.contains(target)) return
        if (mobileAnchorRef?.current?.contains(target)) return
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('touchstart', handleOutsideClick)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('touchstart', handleOutsideClick)
    }
  }, [
    isOpen,
    onClose,
    navigateToTarget,
    filteredItems,
    localizedPaletteItems,
    selectedIndex,
    searchQuery,
    anchorRef,
    mobileAnchorRef,
  ])

  const handlePointerMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (reduceMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  const renderSpotlight = () => {
    if (reduceMotion) return null
    return (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 dark:hidden"
          style={{
            background:
              'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(15,23,42,0.03), transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden opacity-0 group-hover:opacity-100 transition-opacity duration-200 dark:block"
          style={{
            background:
              'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.045), transparent 72%)',
          }}
        />
      </>
    )
  }

  const rubroItems = filteredItems.filter((item) => item.category === 'rubro')
  const actionItems = filteredItems.filter((item) => item.category === 'action')
  const hasSearchQuery = Boolean(searchQuery.trim())

  const containerVariants: Variants = {
    hidden: {
      opacity: 0,
      scale: reduceMotion ? 1 : 0.985,
      y: reduceMotion ? 0 : -8,
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.24,
        ease: [0.16, 1, 0.3, 1],
      },
    },
    exit: {
      opacity: 0,
      scale: reduceMotion ? 1 : 0.988,
      y: reduceMotion ? 0 : -5,
      transition: { duration: 0.17, ease: [0.32, 0, 0.67, 0] },
    },
  }

  return (
    <div
      style={{ viewTransitionName: 'mega-panel-layer' }}
      className="fixed inset-0 z-[55] pointer-events-none"
    >
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] } }}
              onClick={onClose}
              aria-hidden="true"
              className="fixed inset-0 bg-slate-950/45 dark:bg-black/75 backdrop-blur-md z-[55] pointer-events-auto"
            />

            <div className="fixed inset-x-0 top-14 z-[60] flex justify-center px-3 pt-2 pointer-events-none select-none sm:top-18 sm:px-4">
              <motion.div
                ref={panelRef}
                id="mega-panel-palette"
                role="dialog"
                aria-modal="true"
                aria-label={t('megapanel.aria_dialog')}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="pointer-events-auto relative w-full max-w-4xl max-h-[calc(100dvh-88px)] sm:max-h-[min(88vh,calc(100dvh-88px))] overflow-hidden rounded-xl border border-black/[0.10] dark:border-white/[0.11] bg-[#FAFAF8] dark:bg-[#06080C] shadow-[0_24px_60px_-16px_rgba(15,23,42,0.22)] dark:shadow-[0_28px_70px_-16px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col"
              >
                {/* Reflejo especular superior de 1px */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-12 h-px bg-linear-to-r from-transparent via-black/10 dark:via-white/25 to-transparent"
                />

                {/* Barra superior de búsqueda y controles */}
                <div className="relative z-20 border-b border-black/[0.08] dark:border-white/[0.08] px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3 bg-white/70 dark:bg-[#080B10]">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <Search
                      size={15}
                      strokeWidth={1.6}
                      className="text-slate-400 dark:text-[#6B768A] shrink-0"
                      aria-hidden="true"
                    />
                    <input
                      ref={inputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(event) => {
                        setSearchQuery(event.target.value)
                        setSelectedIndex(0)
                      }}
                      placeholder={t('megapanel.search_placeholder')}
                      className="w-full bg-transparent text-xs sm:text-[13px] text-[#0B0F14] dark:text-[#F4F6F9] placeholder:text-slate-400 dark:placeholder:text-[#647084] focus:outline-hidden font-sans"
                      aria-label={t('megapanel.aria_search')}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        skipFocusRestoreRef.current = true
                        onClose()
                        requestOpenCommandPalette()
                      }}
                      title={t('megapanel.open_cmdk')}
                      className="hidden sm:inline-flex items-center font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-slate-600 dark:text-[#94A0B4] border border-black/[0.08] dark:border-white/[0.09] transition-colors cursor-pointer"
                    >
                      {shortcutKey}
                    </button>
                    <span
                      aria-hidden="true"
                      className="hidden sm:block h-4 w-px bg-black/[0.08] dark:bg-white/[0.08] mx-0.5"
                    />
                    <LanguageSwitcher />
                    <ThemeToggle />
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label={t('megapanel.aria_close')}
                      className="p-1.5 rounded-md text-slate-500 hover:text-[#0B0F14] dark:text-[#8E99AD] dark:hover:text-[#F4F6F9] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] transition-colors ml-0.5 cursor-pointer"
                    >
                      <X size={15} strokeWidth={1.6} />
                    </button>
                  </div>
                </div>

                {/* Contenido escrolleable */}
                <div className="relative z-10 overflow-y-auto overscroll-contain p-3.5 sm:p-4 flex-1 min-h-0 space-y-3.5">
                  {/* Soluciones por rubro (matriz estructural 2x3) */}
                  {rubroItems.length > 0 && (
                    <section>
                      <div className="flex items-center justify-between mb-1.5 px-0.5">
                        <span className="font-mono text-[10px] font-medium text-slate-500 dark:text-[#6B768A] uppercase tracking-[0.16em]">
                          {formatSectionHeading(t('megapanel.cat_rubros'))}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-slate-400 dark:text-[#647084]">
                          {rubroItems.length} {t('megapanel.modules_count')}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-lg border border-black/[0.08] dark:border-white/[0.08] bg-black/[0.08] dark:bg-white/[0.08] overflow-hidden">
                        {rubroItems.map((item, itemIndex) => {
                          const globalIndex = filteredItems.indexOf(item)
                          const isSelected = selectedIndex === globalIndex
                          const Icon = item.icon
                          const isOddTail =
                            hasSearchQuery &&
                            rubroItems.length % 2 === 1 &&
                            itemIndex === rubroItems.length - 1

                          return (
                            <Link
                              key={item.id}
                              href={item.href}
                              scroll={!item.href.includes('#')}
                              data-custom-scroll="true"
                              onClick={(event) => navigateToTarget(item.href, event)}
                              onMouseEnter={(event) => {
                                setSelectedIndex(globalIndex)
                                handlePointerMove(event)
                              }}
                              onMouseMove={handlePointerMove}
                              className={`group relative overflow-hidden flex flex-col justify-between px-3.5 py-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-slate-900 dark:focus-visible:ring-white/60 ${
                                isOddTail ? 'sm:col-span-2' : ''
                              } ${
                                isSelected
                                  ? 'bg-[#F1F4F8] dark:bg-[#111724]'
                                  : 'bg-white dark:bg-[#090C12] hover:bg-[#F7F8FA] dark:hover:bg-[#0E131D]'
                              }`}
                            >
                              {renderSpotlight()}
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-slate-900 dark:bg-white transition-opacity duration-150 ${
                                  isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-35'
                                }`}
                              />

                              <div className="relative z-10">
                                <div className="flex items-start justify-between gap-2.5 mb-1.5">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-mono text-[10px] tabular-nums text-slate-400 dark:text-[#647084] shrink-0">
                                      {formatIndex(item.shortcutNumber)}
                                    </span>
                                    <Icon
                                      size={15}
                                      strokeWidth={1.5}
                                      aria-hidden="true"
                                      className={`shrink-0 transition-colors ${
                                        isSelected
                                          ? 'text-[#0B0F14] dark:text-[#F4F6F9]'
                                          : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white'
                                      }`}
                                    />
                                    <h4 className="font-semibold text-[13px] text-[#0B0F14] dark:text-[#F4F6F9] tracking-[-0.015em] leading-snug">
                                      {item.label}
                                    </h4>
                                  </div>

                                  <kbd className="font-mono text-[9.5px] tabular-nums px-1.5 py-0.5 rounded-md bg-black/[0.03] dark:bg-white/[0.04] text-slate-500 dark:text-[#8E99AD] border border-black/[0.08] dark:border-white/[0.08] shrink-0">
                                    {isSelected ? '↵' : item.shortcutNumber}
                                  </kbd>
                                </div>

                                <p className="text-[12px] text-[#4B5563] dark:text-[#8E99AD] leading-relaxed line-clamp-2">
                                  {item.detail}
                                </p>
                              </div>

                              <div className="relative z-10 mt-2.5 pt-2 border-t border-black/[0.05] dark:border-white/[0.05] flex items-center justify-between gap-2 text-[10.5px] font-mono text-[#64748B] dark:text-[#667287]">
                                <span>{item.techFact}</span>
                                <span
                                  aria-hidden="true"
                                  className={`transition-opacity duration-150 shrink-0 ${
                                    isSelected
                                      ? 'opacity-100 text-[#0B0F14] dark:text-[#F4F6F9]'
                                      : 'opacity-0 group-hover:opacity-70 text-slate-500 dark:text-[#94A0B4]'
                                  }`}
                                >
                                  ↵
                                </span>
                              </div>
                            </Link>
                          )
                        })}

                        {/* 6ta celda simétrica: Acceso al catálogo completo de soluciones */}
                        {!hasSearchQuery && (
                          <Link
                            href="/soluciones"
                            data-custom-scroll="true"
                            onClick={(e) => navigateToTarget('/soluciones', e)}
                            onMouseEnter={handlePointerMove}
                            onMouseMove={handlePointerMove}
                            className="group relative overflow-hidden flex flex-col justify-between px-3.5 py-3 bg-[#F7F8F9] dark:bg-[#0B0F17] hover:bg-[#EFF2F6] dark:hover:bg-[#101622] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-slate-900 dark:focus-visible:ring-white/60"
                          >
                            {renderSpotlight()}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-slate-900 dark:bg-white opacity-0 group-hover:opacity-35 transition-opacity duration-150"
                            />

                            <div className="relative z-10">
                              <div className="flex items-start justify-between gap-2.5 mb-1.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <Layers
                                    size={15}
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                    className="text-slate-500 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white transition-colors shrink-0"
                                  />
                                  <h4 className="font-semibold text-[13px] text-[#0B0F14] dark:text-[#F4F6F9] tracking-[-0.015em] leading-snug">
                                    {t('megapanel.arch_banner_title')}
                                  </h4>
                                </div>
                                <ArrowUpRight
                                  size={14}
                                  strokeWidth={1.6}
                                  aria-hidden="true"
                                  className="text-slate-400 dark:text-[#6B768A] group-hover:text-[#0B0F14] dark:group-hover:text-[#F4F6F9] transition-colors shrink-0 mt-0.5"
                                />
                              </div>
                              <p className="text-[12px] text-[#4B5563] dark:text-[#8E99AD] leading-relaxed line-clamp-2">
                                {t('megapanel.arch_banner_sub')}
                              </p>
                            </div>

                            <div className="relative z-10 mt-2.5 pt-2 border-t border-black/[0.05] dark:border-white/[0.05] flex items-center justify-between text-[10.5px] font-mono text-[#0B0F14] dark:text-[#CBD5E1] font-medium">
                              <span>{t('megapanel.arch_banner_cta')}</span>
                            </div>
                          </Link>
                        )}
                      </div>
                    </section>
                  )}

                  {/* Herramientas directas */}
                  {actionItems.length > 0 && (
                    <section>
                      <div className="flex items-center justify-between mb-1.5 px-0.5">
                        <span className="font-mono text-[10px] font-medium text-slate-500 dark:text-[#6B768A] uppercase tracking-[0.16em]">
                          {formatSectionHeading(t('megapanel.cat_actions'))}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 dark:text-[#647084]">
                          {t('megapanel.interactive_access')}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-lg border border-black/[0.08] dark:border-white/[0.08] bg-black/[0.08] dark:bg-white/[0.08] overflow-hidden">
                        {actionItems.map((item, itemIndex) => {
                          const globalIndex = filteredItems.indexOf(item)
                          const isSelected = selectedIndex === globalIndex
                          const Icon = item.icon
                          const isOddTail =
                            actionItems.length % 2 === 1 && itemIndex === actionItems.length - 1

                          return (
                            <Link
                              key={item.id}
                              href={item.href}
                              scroll={!item.href.includes('#')}
                              data-custom-scroll="true"
                              onClick={(event) => navigateToTarget(item.href, event)}
                              onMouseEnter={(event) => {
                                setSelectedIndex(globalIndex)
                                handlePointerMove(event)
                              }}
                              onMouseMove={handlePointerMove}
                              className={`group relative overflow-hidden flex flex-col justify-between px-3.5 py-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-slate-900 dark:focus-visible:ring-white/60 ${
                                isOddTail ? 'sm:col-span-2' : ''
                              } ${
                                isSelected
                                  ? 'bg-[#F1F4F8] dark:bg-[#111724]'
                                  : 'bg-white dark:bg-[#090C12] hover:bg-[#F7F8FA] dark:hover:bg-[#0E131D]'
                              }`}
                            >
                              {renderSpotlight()}
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-slate-900 dark:bg-white transition-opacity duration-150 ${
                                  isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-35'
                                }`}
                              />

                              <div className="relative z-10">
                                <div className="flex items-start justify-between gap-2.5 mb-1.5">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-mono text-[10px] tabular-nums text-slate-400 dark:text-[#647084] shrink-0">
                                      {formatIndex(item.shortcutNumber)}
                                    </span>
                                    <Icon
                                      size={15}
                                      strokeWidth={1.5}
                                      aria-hidden="true"
                                      className={`shrink-0 transition-colors ${
                                        isSelected
                                          ? 'text-[#0B0F14] dark:text-[#F4F6F9]'
                                          : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white'
                                      }`}
                                    />
                                    <h4 className="font-semibold text-[13px] text-[#0B0F14] dark:text-[#F4F6F9] tracking-[-0.015em] leading-snug">
                                      {item.label}
                                    </h4>
                                  </div>

                                  <kbd className="font-mono text-[9.5px] tabular-nums px-1.5 py-0.5 rounded-md bg-black/[0.03] dark:bg-white/[0.04] text-slate-500 dark:text-[#8E99AD] border border-black/[0.08] dark:border-white/[0.08] shrink-0">
                                    {isSelected ? '↵' : item.shortcutNumber}
                                  </kbd>
                                </div>

                                <p className="text-[12px] text-[#4B5563] dark:text-[#8E99AD] leading-relaxed line-clamp-2">
                                  {item.detail}
                                </p>
                              </div>

                              <div className="relative z-10 mt-2.5 pt-2 border-t border-black/[0.05] dark:border-white/[0.05] flex items-center justify-between gap-2 text-[10.5px] font-mono text-[#64748B] dark:text-[#667287]">
                                <span>{item.techFact}</span>
                                <span
                                  aria-hidden="true"
                                  className={`transition-opacity duration-150 shrink-0 ${
                                    isSelected
                                      ? 'opacity-100 text-[#0B0F14] dark:text-[#F4F6F9]'
                                      : 'opacity-0 group-hover:opacity-70 text-slate-500 dark:text-[#94A0B4]'
                                  }`}
                                >
                                  ↵
                                </span>
                              </div>
                            </Link>
                          )
                        })}
                      </div>
                    </section>
                  )}

                  {/* Tira tipográfica de secciones directas */}
                  <nav
                    aria-label={t('megapanel.aria_dialog')}
                    className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.06]"
                  >
                    {[
                      { href: '/portafolio', label: t('nav.casos') },
                      { href: '/precios', label: t('nav.planes') },
                      { href: '/demos', label: t('footer.nav_demo') },
                      { href: '/linux', label: t('nav.linux') },
                      { href: '/classic#contact', label: t('nav.contacto') },
                    ].map((quickLink) => (
                      <Link
                        key={quickLink.href}
                        href={quickLink.href}
                        scroll={!quickLink.href.includes('#')}
                        data-custom-scroll="true"
                        onClick={(e) => navigateToTarget(quickLink.href, e)}
                        className="fx-underline-glide text-[11.5px] font-medium text-slate-600 dark:text-[#94A0B4] hover:text-slate-950 dark:hover:text-white transition-colors"
                      >
                        {quickLink.label}
                      </Link>
                    ))}
                  </nav>

                  {filteredItems.length === 0 && (
                    <div className="py-8 text-center">
                      <p className="font-mono text-xs text-slate-500 dark:text-[#8E99AD]">
                        {t('megapanel.no_results')} &quot;{searchQuery}&quot;
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('')
                          setSelectedIndex(0)
                          inputRef.current?.focus()
                        }}
                        className="mt-2 font-mono text-[11px] text-[#0B0F14] dark:text-[#F4F6F9] hover:underline cursor-pointer"
                      >
                        {t('megapanel.clear_search')}
                      </button>
                    </div>
                  )}
                </div>

                {/* Footer: autoría + estado operativo + acciones principales */}
                <div className="relative z-10 border-t border-black/[0.08] dark:border-white/[0.08] bg-[#F4F4F1] dark:bg-[#05070B] px-3.5 py-3 sm:px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="w-8 h-8 rounded-md border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0C1018] text-[10.5px] font-mono font-semibold tracking-[0.06em] text-[#0B0F14] dark:text-[#F4F6F9] flex items-center justify-center shrink-0">
                      EXE
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold text-xs text-[#0B0F14] dark:text-[#F4F6F9] truncate">
                          Exequiel Echevarría
                        </span>
                        <span className="font-mono text-[10px] text-[#64748B] dark:text-[#8E99AD] border border-black/[0.08] dark:border-white/[0.08] px-1.5 py-0.5 rounded-md bg-white/80 dark:bg-white/[0.03] whitespace-nowrap">
                          Full-Stack · React / TypeScript
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#64748B] dark:text-[#6B768A]">
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              isAvailableNow
                                ? 'bg-emerald-500 dark:bg-emerald-400'
                                : 'bg-amber-500/90 dark:bg-amber-400/85'
                            }`}
                          />
                          {isAvailableNow
                            ? t('megapanel.available_now')
                            : t('megapanel.available_later')}{' '}
                          · {t('megapanel.location')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <Link
                      href="/dashboard"
                      onClick={onClose}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-black/12 dark:border-white/14 bg-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-slate-800 dark:text-[#E2E8F0] font-medium text-[11px] sm:text-xs whitespace-nowrap transition-colors shrink-0 active:scale-[0.98]"
                    >
                      <LayoutDashboard
                        size={14}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="text-slate-500 dark:text-slate-400 shrink-0"
                      />
                      <span className="truncate">{t('megapanel.dashboard_cta')}</span>
                    </Link>
                    <a
                      href={getWhatsAppUrl(t('megapanel.whatsapp_prefill'))}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#0B0F14] text-white hover:bg-[#1A2230] dark:bg-[#F4F6F9] dark:text-[#06080C] dark:hover:bg-white font-semibold text-[11px] sm:text-xs whitespace-nowrap transition-colors shrink-0 active:scale-[0.98]"
                    >
                      <MessageCircle
                        size={14}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="shrink-0"
                      />
                      <span className="truncate">{t('megapanel.whatsapp_cta')}</span>
                      <ArrowUpRight
                        size={13}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="shrink-0"
                      />
                    </a>
                  </div>
                </div>

                {/* Barra inferior de atajos de teclado */}
                <div className="relative z-10 hidden sm:flex px-4 py-2 bg-[#EFEFE9] dark:bg-[#04060A] border-t border-black/[0.06] dark:border-white/[0.06] items-center justify-between text-[10.5px] font-mono text-slate-500 dark:text-[#6B768A]">
                  <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-1.5">
                      <kbd className="px-1.5 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] text-[#0B0F14] dark:text-[#E2E8F0]">
                        ↑↓
                      </kbd>
                      {t('megapanel.nav_hint')}
                    </span>
                    <span aria-hidden="true" className="opacity-40">
                      ·
                    </span>
                    <span className="flex items-center gap-1.5">
                      <kbd className="px-1.5 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] text-[#0B0F14] dark:text-[#E2E8F0]">
                        ↵
                      </kbd>
                      {t('megapanel.open_hint')}
                    </span>
                    <span aria-hidden="true" className="opacity-40">
                      ·
                    </span>
                    <span className="flex items-center gap-1.5">
                      <kbd className="px-1.5 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] text-[#0B0F14] dark:text-[#E2E8F0]">
                        1–7
                      </kbd>
                      {t('megapanel.shortcut_hint')}
                    </span>
                    <span aria-hidden="true" className="opacity-40">
                      ·
                    </span>
                    <span className="flex items-center gap-1.5">
                      <kbd className="px-1.5 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] text-[#0B0F14] dark:text-[#E2E8F0]">
                        esc
                      </kbd>
                      {t('megapanel.close_hint')}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
