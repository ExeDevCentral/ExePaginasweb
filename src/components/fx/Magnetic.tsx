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
      const dt = 1 / 60

      const ax = (-stiffness * (cur.x - tgt.x) - damping * cur.vx) / mass
      const ay = (-stiffness * (cur.y - tgt.y) - damping * cur.vy) / mass
      cur.vx += ax * dt
      cur.vy += ay * dt
      cur.x += cur.vx * dt
      cur.y += cur.vy * dt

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
  }, [])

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
