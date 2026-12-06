'use client'

/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Módulo profundo de micro-interacciones y coreografía GSAP:
 *  1. Stretchy Pill (clip-path / inset asimétrico: lead 0.36s power3.out, trail 0.55s power3.inOut)
 *  2. Fade + Blur Out al cambiar de vista (opacity -> 0, blur(6px), 0.15s)
 *  3. Fade + Rise con stagger en cards/columnas (y: 12 -> 0, 0.4s, stagger: 0.05s, power3.out)
 *  4. Mask Reveal en títulos (overflow: hidden + yPercent: 100 -> 0, 0.5s, power3.out)
 *  5. Count-Up numérico (0.9s, power2.out, tabular-nums y cierre exacto BigInt/moneda)
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Onda concéntrica tipo gota de agua en el punto exacto del clic sobre pestañas o tarjetas.
 */
export function spawnWaterDropRipple(host: HTMLElement, clientX: number, clientY: number): void {
  if (prefersReducedMotionNow()) return
  const rect = host.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return

  if (window.getComputedStyle(host).position === 'static') {
    host.style.position = 'relative'
  }

  const x = clientX - rect.left
  const y = clientY - rect.top
  const size = Math.min(220, Math.max(rect.width, rect.height) * 1.15)

  const drop = document.createElement('span')
  drop.setAttribute('aria-hidden', 'true')
  drop.style.position = 'absolute'
  drop.style.left = `${x - size / 2}px`
  drop.style.top = `${y - size / 2}px`
  drop.style.width = `${size}px`
  drop.style.height = `${size}px`
  drop.style.borderRadius = '9999px'
  drop.style.pointerEvents = 'none'
  drop.style.zIndex = '5'
  drop.style.background =
    'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(16, 185, 129, 0.12) 48%, transparent 72%)'
  drop.style.border = '1px solid rgba(56, 189, 248, 0.35)'

  host.appendChild(drop)

  gsap.fromTo(
    drop,
    { scale: 0.14, opacity: 0.72 },
    {
      scale: 1.85,
      opacity: 0,
      duration: 0.68,
      ease: 'power2.out',
      onComplete: () => {
        drop.remove()
      },
    }
  )
}

/* ============================================================================
 * 1. STRETCHY PILL (Clip-Path con bordes desfasados lead .36s / trail .55s)
 * ========================================================================== */

export interface InsetBox {
  top: number
  right: number
  bottom: number
  left: number
}

export function computeStretchyEdgeOrder(
  from: Pick<InsetBox, 'left' | 'right'> | Pick<InsetBox, 'top' | 'bottom'>,
  to: Pick<InsetBox, 'left' | 'right'> | Pick<InsetBox, 'top' | 'bottom'>,
  axis: 'x' | 'y'
): { lead: keyof InsetBox; trail: keyof InsetBox } {
  if (axis === 'x') {
    const f = from as Pick<InsetBox, 'left' | 'right'>
    const t = to as Pick<InsetBox, 'left' | 'right'>
    // Si avanza hacia la derecha (left crece / right se achica), el borde derecho lidera
    return t.left >= f.left ? { lead: 'right', trail: 'left' } : { lead: 'left', trail: 'right' }
  }
  const f = from as Pick<InsetBox, 'top' | 'bottom'>
  const t = to as Pick<InsetBox, 'top' | 'bottom'>
  return t.top >= f.top ? { lead: 'bottom', trail: 'top' } : { lead: 'top', trail: 'bottom' }
}

export interface StretchyPillItem<T extends string = string> {
  id: T
  label: React.ReactNode
  title?: string
  pillBgClass?: string
  activeTextClass?: string
}

interface StretchyPillTabsProps<T extends string = string> {
  items: readonly StretchyPillItem<T>[]
  activeId: T | null
  onSelect: (id: T) => void
  ariaLabel?: string
  roleType?: 'tablist' | 'group'
  containerClassName?: string
  buttonClassName?: string
  inactiveButtonClassName?: string
  defaultPillBgClass?: string
  defaultActiveTextClass?: string
  radiusPx?: number
}

/**
 * Barra segmentada con píldora elástica `clip-path: inset(...) round ...` animada con GSAP:
 * el borde delantero viaja en 0.34s (`power3.out`) y el trasero en 0.58s (`power3.inOut`),
 * estirando orgánicamente la píldora detrás de los botones reales sin duplicar layout.
 */
export function StretchyPillTabs<T extends string = string>({
  items,
  activeId,
  onSelect,
  ariaLabel,
  roleType = 'group',
  containerClassName = 'inline-flex items-center gap-0.5 rounded-xl border border-slate-300/85 dark:border-border bg-slate-100/90 dark:bg-muted/50 p-1',
  buttonClassName = 'px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer',
  inactiveButtonClassName = 'text-slate-600 hover:text-slate-950 dark:text-muted-foreground dark:hover:text-foreground transition-colors',
  defaultPillBgClass = 'bg-[#4361EE]',
  defaultActiveTextClass = 'text-white',
  radiusPx = 8,
}: Readonly<StretchyPillTabsProps<T>>) {
  const hostRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const stateRef = useRef<InsetBox | null>(null)
  const [ready, setReady] = useState(false)

  const activeItem = activeId ? items.find((it) => it.id === activeId) : undefined
  const hasActive = Boolean(activeItem)
  const resolvedPillBg = activeItem?.pillBgClass ?? defaultPillBgClass
  const resolvedActiveText = activeItem?.activeTextClass ?? defaultActiveTextClass

  // guardrail-ok(useEffect): mide geometría DOM y anima clip-path con GSAP en bordes lead/trail
  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current
    const overlay = overlayRef.current
    const targetBtn = activeId ? btnRefs.current[activeId] : null
    if (!host || !overlay) return

    if (!targetBtn) {
      if (stateRef.current) gsap.killTweensOf(stateRef.current)
      stateRef.current = null
      overlay.style.clipPath = `inset(0px 100% 0px 0px round ${radiusPx}px)`
      return
    }

    const measureTarget = (): InsetBox => {
      const hostW = host.clientWidth
      const hostH = host.clientHeight
      const left = targetBtn.offsetLeft
      const top = targetBtn.offsetTop
      const right = Math.max(0, hostW - (left + targetBtn.offsetWidth))
      const bottom = Math.max(0, hostH - (top + targetBtn.offsetHeight))
      return { top, right, bottom, left }
    }

    const paint = (box: InsetBox) => {
      overlay.style.clipPath = `inset(${Math.max(0, box.top).toFixed(2)}px ${Math.max(0, box.right).toFixed(2)}px ${Math.max(0, box.bottom).toFixed(2)}px ${Math.max(0, box.left).toFixed(2)}px round ${radiusPx}px)`
    }

    const to = measureTarget()
    const st = stateRef.current

    if (st) gsap.killTweensOf(st)

    if (!st || prefersReducedMotionNow()) {
      const initial = { ...to }
      stateRef.current = initial
      paint(initial)
      if (!ready) setReady(true)
    } else {
      const { lead, trail } = computeStretchyEdgeOrder(st, to, 'x')
      gsap.killTweensOf(st)
      gsap.to(st, {
        [lead]: to[lead],
        top: to.top,
        bottom: to.bottom,
        duration: 0.34,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: () => paint(st),
      })
      gsap.to(st, {
        [trail]: to[trail],
        delay: 0.045,
        duration: 0.58,
        ease: 'power3.inOut',
        overwrite: 'auto',
        onUpdate: () => paint(st),
      })
    }

    const handleResize = () => {
      if (stateRef.current) gsap.killTweensOf(stateRef.current)
      const next = measureTarget()
      stateRef.current = { ...next }
      paint(next)
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null
    ro?.observe(host)
    ro?.observe(targetBtn)

    return () => {
      ro?.disconnect()
      if (stateRef.current) gsap.killTweensOf(stateRef.current)
    }
  }, [activeId, items.length, radiusPx, ready])

  return (
    <div
      ref={hostRef}
      role={roleType}
      aria-label={ariaLabel}
      className={`relative select-none ${containerClassName}`}
    >
      {/* Capa 0: Píldora elástica enmascarada con clip-path asimétrico detrás de los botones reales */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 transition-colors duration-200 ${
          ready && hasActive ? 'opacity-100' : 'opacity-0'
        } ${resolvedPillBg}`}
        style={{ clipPath: `inset(0px 100% 0px 0px round ${radiusPx}px)` }}
      />

      {/* Capa 1: Botones interactivos accesibles sobre el mismo layout nativo (flex/grid/wrap) */}
      {items.map((item) => {
        const isActive = Boolean(activeId && item.id === activeId)
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el
            }}
            type="button"
            title={item.title}
            role={roleType === 'tablist' ? 'tab' : undefined}
            aria-selected={roleType === 'tablist' ? isActive : undefined}
            aria-pressed={roleType === 'group' ? isActive : undefined}
            onClick={(e) => {
              spawnWaterDropRipple(e.currentTarget, e.clientX, e.clientY)
              onSelect(item.id)
            }}
            className={`relative z-10 overflow-hidden transition-colors duration-200 ${buttonClassName} ${
              isActive
                ? !ready
                  ? `${resolvedPillBg} ${resolvedActiveText}`
                  : resolvedActiveText
                : inactiveButtonClassName
            }`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Indicador elástico vertical u horizontal para listas con separadores intermedios (ej. Sidebar).
 * Usa la misma física desfasada: borde líder 0.36s `power3.out`, borde trasero 0.55s `power3.inOut`.
 */
export function useStretchyContainerIndicator(
  activeKey: string,
  axis: 'x' | 'y' = 'y',
  layoutKey?: string | number
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const itemRefs = useRef<Record<string, HTMLElement | null>>({})
  const boxRef = useRef<InsetBox | null>(null)

  // guardrail-ok(useEffect): sincroniza el indicador elástico vertical/horizontal sobre refs DOM
  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current
    const indicator = indicatorRef.current
    const target = itemRefs.current[activeKey]
    if (!container || !indicator) return

    if (!target) {
      if (boxRef.current) gsap.killTweensOf(boxRef.current)
      indicator.style.opacity = '0'
      return
    }

    const computeBox = (): InsetBox => {
      const cRect = container.getBoundingClientRect()
      const tRect = target.getBoundingClientRect()
      const left = tRect.left - cRect.left
      const top = tRect.top - cRect.top
      const right = Math.max(0, cRect.width - (left + tRect.width))
      const bottom = Math.max(0, cRect.height - (top + tRect.height))
      return { top, right, bottom, left }
    }

    const paint = (b: InsetBox) => {
      const cW = container.clientWidth
      const cH = container.clientHeight
      const width = Math.max(0, cW - b.left - b.right)
      const height = Math.max(0, cH - b.top - b.bottom)
      indicator.style.opacity = '1'
      indicator.style.margin = '0px'
      indicator.style.top = `${b.top.toFixed(2)}px`
      indicator.style.left = `${b.left.toFixed(2)}px`
      indicator.style.width = `${width.toFixed(2)}px`
      indicator.style.height = `${height.toFixed(2)}px`
    }

    const to = computeBox()
    const st = boxRef.current

    if (!st || prefersReducedMotionNow()) {
      boxRef.current = { ...to }
      paint(to)
    } else {
      const { lead, trail } = computeStretchyEdgeOrder(st, to, axis)
      gsap.killTweensOf(st)
      gsap.to(st, {
        [lead]: to[lead],
        ...(axis === 'y' ? { left: to.left, right: to.right } : { top: to.top, bottom: to.bottom }),
        duration: 0.32,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: () => paint(st),
      })
      gsap.to(st, {
        [trail]: to[trail],
        delay: 0.05,
        duration: 0.56,
        ease: 'power3.inOut',
        overwrite: 'auto',
        onUpdate: () => paint(st),
      })
    }

    const handleResize = () => {
      if (boxRef.current) gsap.killTweensOf(boxRef.current)
      const next = computeBox()
      boxRef.current = { ...next }
      paint(next)
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null
    ro?.observe(container)
    ro?.observe(target)

    return () => {
      ro?.disconnect()
      if (boxRef.current) gsap.killTweensOf(boxRef.current)
    }
  }, [activeKey, axis, layoutKey])

  const registerItem = (key: string) => (el: HTMLElement | null) => {
    itemRefs.current[key] = el
  }

  return { containerRef, indicatorRef, registerItem }
}

/* ============================================================================
 * 4. MASK REVEAL (Wrapper overflow:hidden + yPercent: 100 -> 0, .5s power3.out)
 * ========================================================================== */

interface MaskRevealProps {
  children: React.ReactNode
  className?: string
  innerClassName?: string
  delay?: number
  triggerKey?: string | number
  triggerOnScroll?: boolean
}

export function MaskReveal({
  children,
  className = '',
  innerClassName = '',
  delay = 0,
  triggerKey,
  triggerOnScroll = false,
}: Readonly<MaskRevealProps>) {
  const innerRef = useRef<HTMLSpanElement>(null)

  // guardrail-ok(useEffect): ejecuta Mask Reveal GSAP (yPercent 100 -> 0) al montar o entrar en viewport
  useEffect(() => {
    const el = innerRef.current
    if (!el || prefersReducedMotionNow()) return

    const runReveal = () => {
      gsap.killTweensOf(el)
      gsap.fromTo(
        el,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: 0.5,
          delay,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      )
    }

    if (!triggerOnScroll || typeof IntersectionObserver === 'undefined') {
      runReveal()
      return () => {
        gsap.killTweensOf(el)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          runReveal()
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      gsap.killTweensOf(el)
    }
  }, [delay, triggerKey, triggerOnScroll])

  return (
    <span className={`inline-block overflow-hidden align-bottom ${className}`}>
      <span
        ref={innerRef}
        data-kinetic-title
        className={`inline-block will-change-transform ${innerClassName}`}
      >
        {children}
      </span>
    </span>
  )
}

/* ============================================================================
 * 5. COUNT-UP (0.9s power2.out + tabular-nums + cierre exacto BigInt/Moneda)
 * ========================================================================== */

export interface ParsedMetric {
  prefix: string
  target: number
  thousandSep: '.' | ',' | ''
  suffix: string
}

export function parseFormattedMetric(raw: string): ParsedMetric | null {
  const trimmed = raw.trim()
  const match = /^([^0-9]*?)([0-9][0-9.,]*)(.*)$/.exec(trimmed)
  if (!match) return null

  const prefix = match[1] ?? ''
  const numPart = match[2] ?? ''
  const suffix = match[3] ?? ''

  // Detectar separador de miles (. o ,) en enteros monetarios tipo 1.950.000 o 1,450
  const hasDots = numPart.includes('.')
  const hasCommas = numPart.includes(',')
  let thousandSep: '.' | ',' | '' = ''
  let normalizedDigits = numPart

  if (hasDots && !hasCommas && /^\d{1,3}(\.\d{3})+$/.test(numPart)) {
    thousandSep = '.'
    normalizedDigits = numPart.replace(/\./g, '')
  } else if (hasCommas && !hasDots && /^\d{1,3}(,\d{3})+$/.test(numPart)) {
    thousandSep = ','
    normalizedDigits = numPart.replace(/,/g, '')
  } else if (!hasDots && !hasCommas && /^\d+$/.test(numPart)) {
    thousandSep = ''
  } else {
    return null
  }

  const target = Number(normalizedDigits)
  if (!Number.isFinite(target)) return null

  return { prefix, target, thousandSep, suffix }
}

export function formatInterpolatedMetric(parsed: ParsedMetric, current: number): string {
  const rounded = Math.max(0, Math.round(current))
  const rawDigits = String(rounded)
  const grouped = parsed.thousandSep
    ? rawDigits.replace(/\B(?=(\d{3})+(?!\d))/g, parsed.thousandSep)
    : rawDigits
  return `${parsed.prefix}${grouped}${parsed.suffix}`
}

interface KineticNumberProps {
  formatted: string
  className?: string
  duration?: number
}

export function KineticNumber({
  formatted,
  className = '',
  duration = 0.9,
}: Readonly<KineticNumberProps>) {
  const spanRef = useRef<HTMLSpanElement>(null)
  const prevStateRef = useRef<{ prefix: string; value: number } | null>(null)

  // guardrail-ok(useEffect): interpola conteo numérico en el nodo DOM sin provocar re-renders React
  useEffect(() => {
    const el = spanRef.current
    if (!el) return

    const parsed = parseFormattedMetric(formatted)
    if (!parsed || prefersReducedMotionNow()) {
      el.textContent = formatted
      prevStateRef.current = parsed ? { prefix: parsed.prefix, value: parsed.target } : null
      return
    }

    const prev = prevStateRef.current
    // En primer montaje parte desde 0; al cambiar de monto con igual moneda interpola desde el valor previo
    const startVal = prev && prev.prefix === parsed.prefix ? prev.value : 0
    prevStateRef.current = { prefix: parsed.prefix, value: parsed.target }

    if (startVal === parsed.target && prev !== null) {
      el.textContent = formatted
      return
    }

    const counter = { v: startVal }
    gsap.killTweensOf(counter)
    const tween = gsap.to(counter, {
      v: parsed.target,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = formatInterpolatedMetric(parsed, counter.v)
      },
      onComplete: () => {
        // Garantiza fidelidad exacta 1:1 con BigInt / formato original al finalizar
        el.textContent = formatted
      },
    })

    return () => {
      tween.kill()
    }
  }, [formatted, duration])

  return (
    <span ref={spanRef} data-kinetic-count className={`tabular-nums ${className}`}>
      {formatted}
    </span>
  )
}

/* ============================================================================
 * 2 + 3 + 4. SECUENCIA COREOGRÁFICA COMPLETA AL NAVEGAR / CAMBIAR DE VISTA
 *   .to(view, { opacity: 0, filter: 'blur(6px)', duration: .15 })
 *   -> swap view ->
 *   .from(title, { yPercent: 100, duration: .5, ease: 'power3.out' })
 *   .from(items, { opacity: 0, y: 12, stagger: .05, duration: .4, ease: 'power3.out' }, '<.1')
 * ========================================================================== */

interface KineticStageProps {
  activeKey: string
  children: React.ReactNode
  className?: string
  itemSelector?: string
}

export function KineticStage({
  activeKey,
  children,
  className = '',
  itemSelector = '[data-kinetic-item]',
}: Readonly<KineticStageProps>) {
  const stageRef = useRef<HTMLDivElement>(null)
  const latestChildrenRef = useRef<React.ReactNode>(children)

  const [rendered, setRendered] = useState<{ key: string; node: React.ReactNode }>({
    key: activeKey,
    node: children,
  })
  const isFirstMountRef = useRef(true)

  // Si cambia el contenido dentro de la misma vista activa (ej. refresh de datos), sincroniza sin blur-out
  if (rendered.key === activeKey && rendered.node !== children) {
    setRendered({ key: activeKey, node: children })
  }

  // Sincroniza el ref de children únicamente tras commit para evitar emparejar renders no confirmados
  // guardrail-ok(useEffect): persiste children ya confirmados tras commit antes del efecto de salida
  useEffect(() => {
    latestChildrenRef.current = children
  }, [children])

  // Paso 1: Cuando cambia `activeKey`, ejecuta Fade + Blur Out (.15s) sobre la vista saliente y luego conmuta
  // guardrail-ok(useEffect): coordina salida GSAP blur(6px) 0.15s antes de conmutar el subárbol de vista
  useEffect(() => {
    if (rendered.key === activeKey) return
    const stage = stageRef.current

    if (!stage || prefersReducedMotionNow()) {
      setRendered({ key: activeKey, node: latestChildrenRef.current })
      return
    }

    const prevOpacity = stage.style.opacity
    const prevFilter = stage.style.filter
    let completed = false

    gsap.killTweensOf(stage)
    const exitTween = gsap.to(stage, {
      opacity: 0,
      filter: 'blur(6px)',
      duration: 0.15,
      ease: 'power2.in',
      onComplete: () => {
        completed = true
        setRendered({ key: activeKey, node: latestChildrenRef.current })
      },
    })

    return () => {
      exitTween.kill()
      if (!completed) {
        stage.style.opacity = prevOpacity
        stage.style.filter = prevFilter
      }
    }
  }, [activeKey, rendered.key])

  // Paso 2: Al montar la nueva vista (`rendered.key`), ejecuta la secuencia de entrada:
  // limpia blur -> Mask Reveal en títulos (.5s power3.out) -> Stagger Rise en items (<.1, .4s, stagger .05)
  // guardrail-ok(useEffect): dispara timeline GSAP de entrada (títulos + cards stagger) tras conmutar vista
  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    if (prefersReducedMotionNow()) {
      stage.style.opacity = '1'
      stage.style.filter = 'none'
      return
    }

    const ctx = gsap.context(() => {
      const titles = gsap.utils.toArray<HTMLElement>('[data-kinetic-title]', stage)
      const items = gsap.utils.toArray<HTMLElement>(itemSelector, stage)
      const deepPanels = gsap.utils
        .toArray<HTMLElement>('.rounded-2xl, .rounded-3xl', stage)
        .filter((el) => !items.includes(el) && !el.closest('[data-kinetic-item]'))
        .slice(0, 8)
      const tableRows = gsap.utils.toArray<HTMLElement>('tbody tr', stage).slice(0, 14)

      const tl = gsap.timeline()

      if (isFirstMountRef.current) {
        isFirstMountRef.current = false
        gsap.set(stage, { opacity: 1, filter: 'none' })
      } else {
        tl.fromTo(
          stage,
          { opacity: 0, filter: 'blur(7px)' },
          {
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.22,
            ease: 'power2.out',
            clearProps: 'filter',
          }
        )
      }

      // Ola 1 (0.00s): Mask Reveal del título
      if (titles.length > 0) {
        tl.fromTo(
          titles,
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: 0.52,
            stagger: 0.04,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0
        )
      }

      // Ola 2 (+0.10s): Gotas KPI y tarjetas primarias con demora escalonada
      if (items.length > 0) {
        tl.fromTo(
          items,
          { opacity: 0, y: 16, scale: 0.98, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.48,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter',
          },
          0.1
        )
      }

      // Ola 3 (+0.24s): Paneles secundarios / bloques profundos
      if (deepPanels.length > 0) {
        tl.fromTo(
          deepPanels,
          { opacity: 0, y: 20, filter: 'blur(5px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.54,
            stagger: 0.075,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter',
          },
          0.24
        )
      }

      // Ola 4 (+0.36s): Ondulación secuencial de filas en tablas
      if (tableRows.length > 0) {
        tl.fromTo(
          tableRows,
          { opacity: 0, y: 8, x: -5 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            duration: 0.38,
            stagger: 0.032,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.36
        )
      }
    }, stage)

    return () => {
      ctx.revert()
    }
  }, [rendered.key, itemSelector])

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null
    if (!target) return
    if (target.closest('input, textarea, select')) return
    const card = target.closest('[data-kinetic-item]') as HTMLElement | null
    if (card) {
      spawnWaterDropRipple(card, e.clientX, e.clientY)
    }
  }

  return (
    <div ref={stageRef} onPointerDown={handleStagePointerDown} className={className}>
      {rendered.node}
    </div>
  )
}

/**
 * Hook liviano para aplicar Fade + Rise con stagger (.4s, stagger .05s, power3.out)
 * a grillas de cards o columnas en páginas de aterrizaje.
 */
export function useKineticStagger(triggerKey?: string | number, selector = '[data-kinetic-item]') {
  const scopeRef = useRef<HTMLDivElement>(null)

  // guardrail-ok(useEffect): anima cascada GSAP en grillas de tarjetas o columnas al montar/actualizar filtro
  useIsomorphicLayoutEffect(() => {
    const scope = scopeRef.current
    if (!scope || prefersReducedMotionNow()) return

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(selector, scope)
      if (items.length === 0) return
      gsap.fromTo(
        items,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      )
    }, scope)

    return () => ctx.revert()
  }, [triggerKey, selector])

  return scopeRef
}
