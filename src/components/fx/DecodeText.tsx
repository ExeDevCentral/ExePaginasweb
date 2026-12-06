'use client'

import * as React from 'react'
import { MOTION, prefersReducedMotion } from '@/lib/motion'

const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'

export interface DecodeTextProps {
  text: string
  className?: string
  triggerOnHover?: boolean
}

/**
 * Scramble controlado izquierda -> derecha (24ms/tick, máx 560ms total).
 * Uso exclusivo en labels o encabezados cortos; jamás en párrafos.
 * Accesibilidad: expone el texto final en `aria-label` y oculta la vista animada con `aria-hidden`.
 */
export function DecodeText({
  text,
  className = '',
  triggerOnHover = true,
}: Readonly<DecodeTextProps>) {
  const [display, setDisplay] = React.useState(text)
  const timerRef = React.useRef<number | null>(null)

  const runDecode = React.useCallback(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) {
      setDisplay(text)
      return
    }
    if (timerRef.current !== null) window.clearInterval(timerRef.current)

    const chars = Array.from(text)
    const totalTicks = Math.max(
      1,
      Math.min(
        Math.floor(MOTION.duration.decodeMaxMs / MOTION.duration.decodeTickMs),
        chars.length + 6
      )
    )
    let tick = 0

    timerRef.current = window.setInterval(() => {
      tick += 1
      const progress = tick / totalTicks
      const resolvedCount = Math.floor(progress * chars.length)

      const next = chars
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·' || ch === '-' || ch === '/' || idx < resolvedCount) {
            return ch
          }
          const seed = (idx * 7 + tick * 13) % CHARSET.length
          return CHARSET[seed] ?? ch
        })
        .join('')

      setDisplay(next)

      if (tick >= totalTicks) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current)
          timerRef.current = null
        }
        setDisplay(text)
      }
    }, MOTION.duration.decodeTickMs)
  }, [text])

  // guardrail-ok(useEffect): inicia decodificación controlada al montar o cambiar el texto del label
  React.useEffect(() => {
    runDecode()
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current)
    }
  }, [runDecode])

  return (
    <span
      aria-label={text}
      onMouseEnter={triggerOnHover ? runDecode : undefined}
      className={`inline-block tabular-nums ${className}`}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  )
}
