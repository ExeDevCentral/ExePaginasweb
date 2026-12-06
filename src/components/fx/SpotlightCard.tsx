'use client'

import * as React from 'react'

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

/**
 * Tarjeta con spotlight radial + hairline border reactivo al cursor.
 * Actualiza `--fx-x` / `--fx-y` directo en el DOM vía setProperty (0 re-renders).
 */
export function SpotlightCard({
  children,
  className = '',
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  ...props
}: Readonly<SpotlightCardProps>) {
  const ref = React.useRef<HTMLDivElement>(null)

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (el) {
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--fx-x', `${(e.clientX - rect.left).toFixed(1)}px`)
      el.style.setProperty('--fx-y', `${(e.clientY - rect.top).toFixed(1)}px`)
      el.style.setProperty('--fx-active', '1')
    }
    onPointerMove?.(e)
  }

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    ref.current?.style.setProperty('--fx-active', '1')
    onPointerEnter?.(e)
  }

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    ref.current?.style.setProperty('--fx-active', '0')
    onPointerLeave?.(e)
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`fx-spotlight fx-hairline ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
