'use client'

import * as React from 'react'
import { MOTION } from '@/lib/motion'

export interface BlurTextProps {
  text: string
  className?: string
  staggerSec?: number
  delaySec?: number
}

/**
 * Reveal editorial palabra por palabra (blur 8->0, y 12->0, stagger 0.05s, ease-out).
 */
export function BlurText({
  text,
  className = '',
  staggerSec = MOTION.stagger.base,
  delaySec = 0,
}: Readonly<BlurTextProps>) {
  const words = React.useMemo(() => text.split(/\s+/).filter(Boolean), [text])

  return (
    <span aria-label={text} className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span
            aria-hidden="true"
            className="fx-blur-word"
            style={{ animationDelay: `${(delaySec + idx * staggerSec).toFixed(3)}s` }}
          >
            {word}
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  )
}
