'use client'

import * as React from 'react'
import { MOTION, prefersReducedMotion } from '@/lib/motion'

export interface MagneticProps {
  children: React.ReactNode
  className?: string
  radiusPx?: number
  maxOffsetPx?: number
}

/**
 * Envoltorio magnético para CTAs principales (radio ~80px, desplazamiento máx 8px).
 * Física de resorte `spring.magnetic` ({ stiffness: 150, damping: 15, mass: 0.1 }) en rAF con 0 re-renders.
 */
export function Magnetic({
  children,
  className = '',
  radiusPx = MOTION.magnetic.radiusPx,
  maxOffsetPx = MOTION.magnetic.maxOffsetPx,
}: Readonly<MagneticProps>) {
  const hostRef = React.useRef<HTMLSpanElement>(null)
  const rafRef = React.useRef<number | null>(null)
  const targetRef = React.useRef({ x: 0, y: 0 })
  const currentRef = React.useRef({ x: 0, y: 0, vx: 0, vy: 0 })

  const startLoop = React.useCallback(() => {
    if (rafRef.current !== null) return
    const { stiffness, damping, mass } = MOTION.spring.magnetic

    const step = () => {
      const el = hostRef.current
      if (!el) {
        rafRef.current = null
        return
      }
      const cur = currentRef.current
      const tgt = targetRef.current
      // Sub-stepping (8 pasos por frame) garantiza estabilidad numérica estricta para mass=0.1 (c*h/m = 0.31 << 2)
      const subSteps = 8
      const h = 1 / (60 * subSteps)

      for (let i = 0; i < subSteps; i += 1) {
        const ax = (-stiffness * (cur.x - tgt.x) - damping * cur.vx) / mass
        const ay = (-stiffness * (cur.y - tgt.y) - damping * cur.vy) / mass
        cur.vx += ax * h
        cur.vy += ay * h
        cur.x += cur.vx * h
        cur.y += cur.vy * h
      }

      const limit = maxOffsetPx * 1.5
      cur.x = Math.max(-limit, Math.min(limit, Number.isFinite(cur.x) ? cur.x : 0))
      cur.y = Math.max(-limit, Math.min(limit, Number.isFinite(cur.y) ? cur.y : 0))

      el.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`

      const settled =
        Math.abs(cur.x - tgt.x) < 0.05 &&
        Math.abs(cur.y - tgt.y) < 0.05 &&
        Math.abs(cur.vx) < 0.05 &&
        Math.abs(cur.vy) < 0.05

      if (settled) {
        cur.x = tgt.x
        cur.y = tgt.y
        cur.vx = 0
        cur.vy = 0
        el.style.transform =
          tgt.x === 0 && tgt.y === 0 ? '' : `translate3d(${tgt.x}px, ${tgt.y}px, 0)`
        rafRef.current = null
        return
      }
      rafRef.current = window.requestAnimationFrame(step)
    }

    rafRef.current = window.requestAnimationFrame(step)
  }, [maxOffsetPx])

  // guardrail-ok(useEffect): escucha global pasiva de puntero fino dentro del radio magnético
  React.useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return
    if (window.matchMedia('(pointer: coarse)').matches) return

    const onPointerMove = (e: PointerEvent) => {
      const el = hostRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const dist = Math.hypot(dx, dy)
      const activeRadius = radiusPx + Math.max(rect.width, rect.height) * 0.5

      if (dist < activeRadius) {
        const pull = 1 - dist / activeRadius
        const clampedX = Math.max(-maxOffsetPx, Math.min(maxOffsetPx, dx * pull * 0.35))
        const clampedY = Math.max(-maxOffsetPx, Math.min(maxOffsetPx, dy * pull * 0.35))
        targetRef.current = { x: clampedX, y: clampedY }
        startLoop()
      } else if (targetRef.current.x !== 0 || targetRef.current.y !== 0) {
        targetRef.current = { x: 0, y: 0 }
        startLoop()
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [radiusPx, maxOffsetPx, startLoop])

  return (
    <span ref={hostRef} className={`inline-flex will-change-transform ${className}`}>
      {children}
    </span>
  )
}
