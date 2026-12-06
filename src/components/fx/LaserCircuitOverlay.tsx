'use client'

import * as React from 'react'

export interface LaserCircuitOverlayProps {
  /** Tono del haz láser: 'emerald' (estilo Hero emerald→cyan) o 'rose' (modo corte HTTP 402) */
  tone?: 'emerald' | 'rose'
  className?: string
}

export interface LaserSeamLineProps {
  /** Dirección exacta de la costura estructural ('x' horizontal o 'y' vertical) */
  axis: 'x' | 'y'
  tone?: 'emerald' | 'rose'
  durationSec?: number
  delaySec?: number
  reverse?: boolean
  className?: string
}

/**
 * Doble haz láser perimetral ultra-fino (~1.15px) y largo en contra-rotación
 * ceñido estrictamente al borde externo redondeado del contenedor (nunca cruza texto ni botones).
 */
export function LaserCircuitOverlay({
  tone = 'emerald',
  className = '',
}: Readonly<LaserCircuitOverlayProps>) {
  const uid = React.useId().replace(/:/g, '')
  const isRose = tone === 'rose'

  const cStart = isRose ? '#f43f5e' : '#10b981'
  const cMid = isRose ? '#fb7185' : '#22d3ee'
  const cTip = isRose ? '#fde68a' : '#a7f3d0'

  const perimeterPath =
    'M 24 1 H 976 Q 999 1 999 24 V 696 Q 999 719 976 719 H 24 Q 1 719 1 696 V 24 Q 1 1 24 1 Z'

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 720"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 z-20 h-full w-full overflow-hidden rounded-[inherit] ${className}`}
    >
      <defs>
        <linearGradient id={`${uid}-cw`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={cStart} stopOpacity="0.12" />
          <stop offset="48%" stopColor={cStart} stopOpacity="0.95" />
          <stop offset="82%" stopColor={cMid} stopOpacity="1" />
          <stop offset="100%" stopColor={cTip} stopOpacity="1" />
        </linearGradient>

        <linearGradient id={`${uid}-ccw`} x1="100%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={cMid} stopOpacity="0.1" />
          <stop offset="55%" stopColor={cMid} stopOpacity="0.85" />
          <stop offset="100%" stopColor={cStart} stopOpacity="0.95" />
        </linearGradient>

        <filter id={`${uid}-glow`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Haz 1 (horario): largo y ultra-fino estilo Hero */}
      <g>
        <path
          d={perimeterPath}
          pathLength={100}
          fill="none"
          stroke={`url(#${uid}-cw)`}
          strokeWidth="3"
          strokeOpacity="0.28"
          strokeLinecap="round"
          strokeDasharray="19 81"
          vectorEffect="non-scaling-stroke"
          filter={`url(#${uid}-glow)`}
          className="fx-laser-loop"
          style={{ '--fx-laser-duration': '8s' } as React.CSSProperties}
        />
        <path
          d={perimeterPath}
          pathLength={100}
          fill="none"
          stroke={`url(#${uid}-cw)`}
          strokeWidth="1.2"
          strokeOpacity="0.95"
          strokeLinecap="round"
          strokeDasharray="19 81"
          vectorEffect="non-scaling-stroke"
          className="fx-laser-loop"
          style={{ '--fx-laser-duration': '8s' } as React.CSSProperties}
        />
      </g>

      {/* Haz 2 (antihorario desfasado): eco artístico en ruta opuesta */}
      <g>
        <path
          d={perimeterPath}
          pathLength={100}
          fill="none"
          stroke={`url(#${uid}-ccw)`}
          strokeWidth="2.4"
          strokeOpacity="0.2"
          strokeLinecap="round"
          strokeDasharray="14 86"
          vectorEffect="non-scaling-stroke"
          filter={`url(#${uid}-glow)`}
          className="fx-laser-loop-rev"
          style={
            { '--fx-laser-duration': '12.5s', '--fx-laser-delay': '-4.5s' } as React.CSSProperties
          }
        />
        <path
          d={perimeterPath}
          pathLength={100}
          fill="none"
          stroke={`url(#${uid}-ccw)`}
          strokeWidth="1"
          strokeOpacity="0.72"
          strokeLinecap="round"
          strokeDasharray="14 86"
          vectorEffect="non-scaling-stroke"
          className="fx-laser-loop-rev"
          style={
            { '--fx-laser-duration': '12.5s', '--fx-laser-delay': '-4.5s' } as React.CSSProperties
          }
        />
      </g>
    </svg>
  )
}

/**
 * Haz láser lineal de 1px anclado exactamente sobre un divisor estructural real (border-r / border-t),
 * garantizando que nunca se desalinee ni atraviese texto o botones en ningún viewport.
 */
export function LaserSeamLine({
  axis,
  tone = 'emerald',
  durationSec = axis === 'y' ? 8.5 : 10,
  delaySec = 0,
  reverse = false,
  className = '',
}: Readonly<LaserSeamLineProps>) {
  const isRose = tone === 'rose'
  const gradX = isRose
    ? 'linear-gradient(90deg, transparent, rgba(244,63,94,0.85), rgba(251,146,60,0.95), transparent)'
    : 'linear-gradient(90deg, transparent, rgba(16,185,129,0.85), rgba(34,211,238,0.95), transparent)'
  const gradY = isRose
    ? 'linear-gradient(180deg, transparent, rgba(244,63,94,0.85), rgba(251,146,60,0.95), transparent)'
    : 'linear-gradient(180deg, transparent, rgba(16,185,129,0.85), rgba(34,211,238,0.95), transparent)'

  const animClass =
    axis === 'y' ? 'fx-seam-flow-y' : reverse ? 'fx-seam-flow-x-rev' : 'fx-seam-flow-x'

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute overflow-hidden ${
        axis === 'x' ? 'h-px' : 'w-px'
      } ${className}`}
    >
      <span
        className={`block ${axis === 'x' ? 'h-full w-[28%]' : 'w-full h-[34%]'} ${animClass}`}
        style={
          {
            background: axis === 'x' ? gradX : gradY,
            boxShadow: isRose
              ? '0 0 8px rgba(244, 63, 94, 0.55)'
              : '0 0 8px rgba(34, 211, 238, 0.5)',
            '--fx-laser-duration': `${durationSec}s`,
            '--fx-laser-delay': `${delaySec}s`,
          } as React.CSSProperties
        }
      />
    </span>
  )
}
