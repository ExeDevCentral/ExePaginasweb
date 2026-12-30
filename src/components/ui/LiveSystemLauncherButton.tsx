/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * LiveSystemLauncherButton: Botón arquitectónico de precisión (vidrio obsidiana/alabastro +
 * hairline especular 1px + micro-haz inferior en hover) para lanzar sistemas reales en producción.
 */
'use client'

import React, { useCallback } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { CyberRocketLaunch } from '@/components/ui/MagnificentIcons'

export interface LiveSystemLauncherButtonProps {
  label: string
  sublabel?: string | undefined
  href: string
  icon?: React.ReactNode | undefined
  color?: ('emerald' | 'cyan' | 'amber' | 'fuchsia') | undefined
  target?: '_self' | '_blank' | undefined
  className?: string | undefined
  compact?: boolean | undefined
  variant?: ('tactical' | 'pill' | 'arcade') | undefined
  surface?: ('auto' | 'dark') | undefined
}

const TONE_ACCENT = {
  emerald: {
    beam: 'via-emerald-500/80 dark:via-emerald-400/80',
    iconText: 'text-emerald-600 dark:text-emerald-400',
    iconSlotHover: 'group-hover:border-emerald-500/35 dark:group-hover:border-emerald-400/35',
    arrowHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-300',
  },
  cyan: {
    beam: 'via-cyan-500/80 dark:via-cyan-400/80',
    iconText: 'text-cyan-600 dark:text-cyan-400',
    iconSlotHover: 'group-hover:border-cyan-500/35 dark:group-hover:border-cyan-400/35',
    arrowHover: 'group-hover:text-cyan-600 dark:group-hover:text-cyan-300',
  },
  amber: {
    beam: 'via-amber-500/80 dark:via-amber-400/80',
    iconText: 'text-amber-600 dark:text-amber-400',
    iconSlotHover: 'group-hover:border-amber-500/35 dark:group-hover:border-amber-400/35',
    arrowHover: 'group-hover:text-amber-600 dark:group-hover:text-amber-300',
  },
  fuchsia: {
    beam: 'via-fuchsia-500/80 dark:via-fuchsia-400/80',
    iconText: 'text-fuchsia-600 dark:text-fuchsia-400',
    iconSlotHover: 'group-hover:border-fuchsia-500/35 dark:group-hover:border-fuchsia-400/35',
    arrowHover: 'group-hover:text-fuchsia-600 dark:group-hover:text-fuchsia-300',
  },
}

export default function LiveSystemLauncherButton({
  label,
  sublabel,
  href,
  icon,
  color = 'cyan',
  target = '_blank',
  className = '',
  compact = false,
  surface = 'auto',
}: Readonly<LiveSystemLauncherButtonProps>) {
  const theme = TONE_ACCENT[color] ?? TONE_ACCENT.cyan
  const isDarkSurface = surface === 'dark'

  const surfaceContainerClass = isDarkSurface
    ? 'border-white/[0.18] hover:border-white/[0.34] bg-white/[0.08] hover:bg-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_20px_-10px_rgba(0,0,0,0.65)]'
    : 'border-slate-900/[0.1] dark:border-white/[0.11] hover:border-slate-900/[0.2] dark:hover:border-white/[0.22] bg-slate-950/[0.025] hover:bg-slate-950/[0.05] dark:bg-white/[0.035] dark:hover:bg-white/[0.075] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_8px_20px_-10px_rgba(0,0,0,0.6)]'
  const sheenClass = isDarkSurface ? 'via-white/[0.12]' : 'via-white/25 dark:via-white/[0.08]'
  const iconSlotClass = isDarkSurface
    ? 'bg-white/[0.1] border-white/[0.16]'
    : 'bg-white/80 dark:bg-white/[0.05] border-slate-900/[0.08] dark:border-white/[0.09]'
  const labelClass = isDarkSurface
    ? 'text-slate-100 group-hover:text-white'
    : 'text-slate-900 dark:text-slate-100 group-hover:text-slate-950 dark:group-hover:text-white'
  const arrowClass = isDarkSurface ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'

  // Micro-audio sintetizado háptico (cero archivos externos, oscilador Web Audio puro)
  const playTactileBeep = useCallback((freq = 1050) => {
    try {
      if (typeof window === 'undefined') return
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(freq * 1.3, ctx.currentTime + 0.035)
      gain.gain.setValueAtTime(0.02, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.035)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.035)
    } catch {
      // Ignorar si el navegador bloquea audio por falta de interacción
    }
  }, [])

  return (
    <motion.a
      href={href}
      target={target}
      rel="noopener noreferrer"
      data-live-launcher="true"
      data-target-url={href}
      title={sublabel ?? label}
      onMouseEnter={() => playTactileBeep(1100)}
      onClick={() => playTactileBeep(1350)}
      whileTap={{ scale: 0.985 }}
      className={`group relative inline-flex items-center gap-2.5 rounded-[10px] border ${surfaceContainerClass} backdrop-blur-md transition-all duration-200 cursor-pointer select-none overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
        compact ? 'px-3 py-2' : 'px-4 py-2.5'
      } ${className}`}
    >
      {/* Barrido especular diagonal ultra-sutil al hover */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-linear-to-r from-transparent ${sheenClass} to-transparent`}
      />

      {/* Hairline inferior de precisión (revela el acento sin teñir toda la caja) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 inset-x-3 h-px bg-linear-to-r from-transparent ${theme.beam} to-transparent opacity-35 group-hover:opacity-100 transition-opacity duration-300`}
      />

      {/* Bloque izquierdo: micro-housing de ícono + etiqueta limpia */}
      <span className="relative z-10 flex items-center gap-2.5 min-w-0">
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-[6px] border transition-colors duration-200 shrink-0 ${iconSlotClass} ${theme.iconSlotHover}`}
        >
          {icon ?? <CyberRocketLaunch size={13} className={theme.iconText} />}
        </span>
        <span
          className={`font-mono text-[11px] sm:text-xs font-semibold tracking-[0.09em] uppercase transition-colors truncate ${labelClass}`}
        >
          {label}
        </span>
      </span>

      {/* Flecha direccional de acceso exterior */}
      <ArrowUpRight
        className={`relative z-10 w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0 ${arrowClass} ${theme.arrowHover}`}
      />
    </motion.a>
  )
}
