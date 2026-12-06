'use client'

import * as React from 'react'
import { MOTION } from '@/lib/motion'

export interface BorderBeamProps {
  color?: string
  durationSec?: number
  className?: string
}

/**
 * Haz de luz de 1px recorriendo el borde vía @property --fx-angle + conic-gradient.
 * Regla de diseño: usar estrictamente en 1 solo elemento focal del hero por viewport.
 */
export function BorderBeam({
  color,
  durationSec = MOTION.duration.beam,
  className = '',
}: Readonly<BorderBeamProps>) {
  const style: React.CSSProperties = {
    ['--fx-beam-duration' as string]: `${durationSec}s`,
    ...(color ? { ['--fx-beam-color' as string]: color } : {}),
  }

  return <span aria-hidden="true" className={`fx-border-beam ${className}`} style={style} />
}
