'use client'

/**
 * Instancia única global de grano sutil SVG feTurbulence (opacity 0.035, mix-blend-mode: overlay).
 */
export function NoiseOverlay() {
  return <div aria-hidden="true" className="fx-noise-global" />
}
