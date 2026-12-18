/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * ArchitecturalTag: Placa técnica de especificación (estética Linear / Vercel / uitripled Carbon-Glass).
 * Reemplaza los badges pill redondeados de neón por una superficie arquitectónica neutra con
 * hairline especular 1px, micro-barra vertical de acento y divisor tipográfico automático.
 */
'use client'

import React from 'react'

export type ArchitecturalTagTone = 'emerald' | 'amber' | 'cyan' | 'violet' | 'rose' | 'neutral'

export interface ArchitecturalTagProps {
  /** Texto de la etiqueta. Si incluye " · ", se divide automáticamente en prefijo + divisor hairline + valor. */
  label: string
  /** Acento cromático sutil para la micro-barra lateral (2.5px × 10px). */
  tone?: ArchitecturalTagTone | undefined
  /** Superficie: 'surface' adapta light/dark; 'overlay' usa vidrio obsidiana sobre fotografías oscuras. */
  surface?: ('surface' | 'overlay') | undefined
  /** Tamaño compacto o estándar. */
  size?: ('xs' | 'sm') | undefined
  /** Clases adicionales. */
  className?: string | undefined
}

const TONE_BAR: Record<ArchitecturalTagTone, string> = {
  emerald: 'bg-emerald-500 dark:bg-emerald-400',
  amber: 'bg-amber-500 dark:bg-amber-400',
  cyan: 'bg-cyan-500 dark:bg-cyan-400',
  violet: 'bg-violet-500 dark:bg-violet-400',
  rose: 'bg-rose-500 dark:bg-rose-400',
  neutral: 'bg-slate-400 dark:bg-slate-500',
}

export default function ArchitecturalTag({
  label,
  tone = 'emerald',
  surface = 'surface',
  size = 'sm',
  className = '',
}: Readonly<ArchitecturalTagProps>) {
  const splitIdx = label.indexOf(' · ')
  const hasSplit = splitIdx > 0 && splitIdx < label.length - 3
  const prefix = hasSplit ? label.slice(0, splitIdx).trim() : null
  const value = hasSplit ? label.slice(splitIdx + 3).trim() : label

  const surfaceClasses =
    surface === 'overlay'
      ? 'bg-slate-950/75 border-white/[0.14] text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.28)]'
      : 'bg-slate-950/[0.03] dark:bg-white/[0.04] border-slate-900/[0.1] dark:border-white/[0.11] text-slate-900 dark:text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-slate-900/[0.18] dark:hover:border-white/[0.2]'

  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-0.5 text-[9.5px] gap-1.5 tracking-[0.1em]'
      : 'px-2.5 py-1 text-[10px] gap-2 tracking-[0.11em]'

  return (
    <span
      className={`inline-flex items-center rounded-[6px] border backdrop-blur-md font-mono uppercase transition-colors duration-200 select-none ${surfaceClasses} ${sizeClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`w-[2.5px] h-2.5 rounded-[1px] shrink-0 ${TONE_BAR[tone]}`}
      />
      {prefix ? (
        <>
          <span
            className={
              surface === 'overlay'
                ? 'text-slate-400 font-medium'
                : 'text-slate-500 dark:text-slate-400 font-medium'
            }
          >
            {prefix}
          </span>
          <span
            aria-hidden="true"
            className={
              surface === 'overlay'
                ? 'h-2.5 w-px bg-white/15 shrink-0'
                : 'h-2.5 w-px bg-slate-900/12 dark:bg-white/14 shrink-0'
            }
          />
          <span className="font-semibold tabular-nums">{value}</span>
        </>
      ) : (
        <span className="font-semibold tabular-nums">{value}</span>
      )}
    </span>
  )
}
