/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Fuente única de Motion Tokens (Linear / Vercel / Rauno / Stripe).
 * Prohibido dispersar duraciones, curvas o springs mágicos fuera de este módulo.
 */

export const MOTION = {
  ease: {
    out: [0.22, 1, 0.36, 1] as const,
    inOut: [0.65, 0, 0.35, 1] as const,
    outCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
    inOutCss: 'cubic-bezier(0.65, 0, 0.35, 1)',
  },
  spring: {
    soft: { stiffness: 120, damping: 20, mass: 1 } as const,
    snappy: { stiffness: 300, damping: 30, mass: 1 } as const,
    magnetic: { stiffness: 150, damping: 15, mass: 0.1 } as const,
  },
  duration: {
    reveal: 0.72,
    hover: 0.2,
    ambient: 12,
    beam: 8,
    decodeTickMs: 24,
    decodeMaxMs: 560,
  },
  stagger: {
    tight: 0.04,
    base: 0.05,
    relaxed: 0.08,
  },
  blur: {
    maxDesktopPx: 10,
    maxMobilePx: 6,
    wordRevealPx: 8,
  },
  magnetic: {
    radiusPx: 80,
    maxOffsetPx: 8,
  },
  reveal: {
    y: 10,
    duration: 0.62,
    stagger: 0.06,
    viewport: { once: true, amount: 0.08 } as const,
  },
} as const

export function createRevealTransition(delay = 0) {
  return {
    duration: MOTION.reveal.duration,
    delay,
    ease: MOTION.ease.out,
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
