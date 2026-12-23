'use client'

import React, { useEffect, useId, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useTheme } from '@/core/theme/ThemeContext'

/**
 * Definición astronómica de una Casa del Zodíaco:
 * - coords normalizadas en [-1, 1] x [-1, 1] respetando la geometría real de cada constelación
 * - mag: magnitud estelar relativa (1.0 = estrella Alfa principal con halo, 0.5 = secundaria)
 * - edges: segmentos explícitos que trazan la figura astronómica clásica
 */
interface ConstellationDef {
  id: string
  name: string
  glyph: string
  colorDark: string
  colorLight: string
  stars: Array<[number, number, number]> // [nx, ny, importance (0.5 - 1.0)]
  edges: Array<[number, number]>
}

const ZODIAC_CONSTELLATIONS: ConstellationDef[] = [
  {
    id: 'aries',
    name: 'ARIES',
    glyph: '♈',
    colorDark: '#38bdf8',
    colorLight: '#0284c7',
    // Hamal (α), Sheratan (β), Mesarthim (γ), 41 Arietis (c)
    stars: [
      [-0.75, -0.35, 0.85], // 0: 41 Ari
      [0.15, -0.05, 1.0], // 1: Hamal (α)
      [0.62, 0.22, 0.85], // 2: Sheratan (β)
      [0.78, 0.48, 0.65], // 3: Mesarthim (γ)
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
  {
    id: 'tauro',
    name: 'TAURO',
    glyph: '♉',
    colorDark: '#2dd4bf',
    colorLight: '#0d9488',
    // Aldebaran (α), Hyades V-shape, Elnath (β) & Tianguan (ζ) horns
    stars: [
      [-0.85, -0.58, 0.9], // 0: Elnath (β - cuerno norte)
      [-0.78, 0.12, 0.8], // 1: Tianguan (ζ - cuerno sur)
      [-0.08, -0.22, 0.75], // 2: Ain (ε)
      [0.05, 0.08, 1.0], // 3: Aldebaran (α)
      [0.32, 0.02, 0.7], // 4: Hyadum I (γ)
      [0.75, 0.35, 0.65], // 5: Lambda Tauri (λ)
    ],
    edges: [
      [0, 2],
      [2, 4],
      [1, 3],
      [3, 4],
      [4, 5],
    ],
  },
  {
    id: 'geminis',
    name: 'GÉMINIS',
    glyph: '♊',
    colorDark: '#818cf8',
    colorLight: '#4f46e5',
    // Castor (α) y Pollux (β) con cuerpos paralelos
    stars: [
      [-0.55, -0.68, 0.95], // 0: Castor (α)
      [-0.48, 0.55, 1.0], // 1: Pollux (β)
      [-0.05, -0.35, 0.75], // 2: Mebsuta (ε)
      [0.05, 0.32, 0.75], // 3: Wasat (δ)
      [0.65, -0.45, 0.7], // 4: Tejat (μ)
      [0.72, 0.42, 0.85], // 5: Alhena (γ)
    ],
    edges: [
      [0, 1],
      [0, 2],
      [2, 4],
      [1, 3],
      [3, 5],
    ],
  },
  {
    id: 'cancer',
    name: 'CÁNCER',
    glyph: '♋',
    colorDark: '#38bdf8',
    colorLight: '#0369a1',
    // Forma de Y invertida centrada en Asellus Borealis/Australis
    stars: [
      [-0.65, -0.42, 0.75], // 0: Iota Cancri (ι)
      [-0.08, -0.08, 0.7], // 1: Asellus Borealis (γ)
      [0.05, 0.14, 0.8], // 2: Asellus Australis (δ)
      [0.62, -0.32, 0.85], // 3: Acubens (α)
      [0.58, 0.58, 0.9], // 4: Al Tarf (β)
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
  },
  {
    id: 'leo',
    name: 'LEO',
    glyph: '♌',
    colorDark: '#fbbf24',
    colorLight: '#d97706',
    // La Hoz (cabeza) + Regulus (α) + triángulo trasero con Denebola (β)
    stars: [
      [0.72, -0.48, 0.8], // 0: Ras Elased (ε)
      [0.45, -0.68, 0.7], // 1: Adhafera (ζ)
      [0.18, -0.32, 0.9], // 2: Algieba (γ)
      [0.25, 0.08, 0.7], // 3: Eta Leonis (η)
      [0.38, 0.48, 1.0], // 4: Regulus (α)
      [-0.32, -0.15, 0.8], // 5: Zosma (δ)
      [-0.28, 0.32, 0.75], // 6: Chertan (θ)
      [-0.82, 0.12, 0.95], // 7: Denebola (β)
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
      [5, 7],
      [6, 7],
    ],
  },
  {
    id: 'virgo',
    name: 'VIRGO',
    glyph: '♍',
    colorDark: '#34d399',
    colorLight: '#059669',
    // Spica (α), Porrima (γ), Vindemiatrix (ε), Heze (ζ)
    stars: [
      [-0.68, 0.48, 1.0], // 0: Spica (α)
      [-0.35, -0.18, 0.75], // 1: Heze (ζ)
      [0.05, 0.08, 0.85], // 2: Porrima (γ)
      [0.22, -0.25, 0.75], // 3: Auva (δ)
      [0.45, -0.65, 0.85], // 4: Vindemiatrix (ε)
      [0.68, 0.25, 0.75], // 5: Zavijava (β)
    ],
    edges: [
      [0, 2],
      [0, 1],
      [1, 3],
      [2, 3],
      [3, 4],
      [2, 5],
    ],
  },
  {
    id: 'libra',
    name: 'LIBRA',
    glyph: '♎',
    colorDark: '#a78bfa',
    colorLight: '#7c3aed',
    // Zubeneschamali (β), Zubenelgenubi (α), Brachium (σ), Gamma (γ)
    stars: [
      [-0.08, -0.58, 0.95], // 0: Zubeneschamali (β)
      [0.58, -0.12, 0.9], // 1: Zubenelgenubi (α)
      [-0.58, 0.05, 0.75], // 2: Zubenelhakrabi (γ)
      [0.18, 0.58, 0.8], // 3: Brachium (σ)
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ],
  },
  {
    id: 'escorpio',
    name: 'ESCORPIO',
    glyph: '♏',
    colorDark: '#f43f5e',
    colorLight: '#e11d48',
    // Pinzas + Antares (α) + curva en J del aguijón (Shaula λ)
    stars: [
      [0.72, -0.58, 0.8], // 0: Graffias (β)
      [0.62, -0.22, 0.85], // 1: Dschubba (δ)
      [0.52, 0.08, 0.75], // 2: Pi Scorpii (π)
      [0.22, -0.15, 1.0], // 3: Antares (α)
      [-0.08, 0.18, 0.8], // 4: Larawag (ε)
      [-0.25, 0.58, 0.85], // 5: Sargas (θ)
      [-0.62, 0.52, 0.75], // 6: Kappa (κ)
      [-0.52, 0.22, 0.95], // 7: Shaula (λ - aguijón)
    ],
    edges: [
      [0, 1],
      [2, 1],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
  },
  {
    id: 'sagitario',
    name: 'SAGITARIO',
    glyph: '♐',
    colorDark: '#38bdf8',
    colorLight: '#0284c7',
    // El famoso asterismo de "La Tetera" (Teapot): Kaus Borealis, Kaus Media, Kaus Australis, Alnasl, Nunki, Ascella
    stars: [
      [-0.05, -0.58, 0.85], // 0: Kaus Borealis (λ - tapa)
      [0.28, -0.05, 0.8], // 1: Kaus Media (δ)
      [0.18, 0.48, 1.0], // 2: Kaus Australis (ε - base)
      [0.72, 0.15, 0.8], // 3: Alnasl (γ - pico)
      [-0.28, -0.12, 0.75], // 4: Phi Sgr (φ)
      [-0.38, 0.42, 0.85], // 5: Ascella (ζ - base asa)
      [-0.68, -0.22, 0.95], // 6: Nunki (σ - tope asa)
    ],
    edges: [
      [0, 1],
      [0, 4],
      [1, 4],
      [1, 2],
      [4, 5],
      [2, 5],
      [1, 3],
      [2, 3],
      [4, 6],
      [5, 6],
    ],
  },
  {
    id: 'capricornio',
    name: 'CAPRICORNIO',
    glyph: '♑',
    colorDark: '#2dd4bf',
    colorLight: '#0d9488',
    // Triángulo cósmico / boomerang: Algedi (α), Dabih (β), Nashira (γ), Deneb Algedi (δ)
    stars: [
      [0.68, -0.45, 0.8], // 0: Algedi (α)
      [0.58, -0.18, 0.9], // 1: Dabih (β)
      [0.15, 0.48, 0.75], // 2: Omega Cap (ω)
      [-0.25, 0.25, 0.75], // 3: Zeta Cap (ζ)
      [-0.52, -0.12, 0.8], // 4: Nashira (γ)
      [-0.72, -0.28, 0.95], // 5: Deneb Algedi (δ)
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 5],
      [5, 4],
      [4, 1],
    ],
  },
  {
    id: 'acuario',
    name: 'ACUARIO',
    glyph: '♒',
    colorDark: '#60a5fa',
    colorLight: '#2563eb',
    // Sadalmelik (α), Sadalsuud (β), Jarra de Agua (ζ) y corriente hacia Skat (δ)
    stars: [
      [0.58, -0.22, 0.95], // 0: Sadalsuud (β)
      [0.12, -0.45, 0.9], // 1: Sadalmelik (α)
      [-0.22, -0.35, 0.8], // 2: Sadachbia (γ)
      [-0.45, -0.42, 0.85], // 3: Zeta Aquarii (ζ - Jarra)
      [-0.28, 0.08, 0.75], // 4: Lambda Aquarii (λ)
      [-0.48, 0.55, 0.85], // 5: Skat (δ)
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
  },
  {
    id: 'piscis',
    name: 'PISCIS',
    glyph: '♓',
    colorDark: '#c084fc',
    colorLight: '#7c3aed',
    // Dos peces unidos en V por el nudo Alrescha (α)
    stars: [
      [0.62, 0.52, 0.95], // 0: Alrescha (α - el nudo)
      [0.42, 0.05, 0.75], // 1: Omicron Psc (ο)
      [0.25, -0.48, 0.85], // 2: Eta Psc (η)
      [0.48, -0.62, 0.7], // 3: Upsilon Psc (υ)
      [-0.05, 0.35, 0.75], // 4: Omega Psc (ω)
      [-0.48, 0.25, 0.8], // 5: Iota Psc (ι)
      [-0.68, 0.42, 0.8], // 6: Gamma Psc (γ)
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [4, 5],
      [5, 6],
    ],
  },
]

interface AmbientStar {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  phase: number
}

interface RailPulse {
  axis: 'x' | 'y'
  lane: number
  pos: number
  speed: number
  length: number
  dir: 1 | -1
  accentIndex: 0 | 1
}

const GRID_PITCH = 144

/**
 * Fondo interactivo de precisión astronómica y arquitectónica:
 * Combina una retícula cartográfica de paso 144px (cruces fiduciales, sub-ejes y lupa óptica al cursor),
 * arcos de astrolabio, pulsos sobre rieles y las 12 Constelaciones del Zodíaco con geometría real,
 * calibrado para Tema Claro (#FAF7F2) y Tema Oscuro (#080c14).
 */
export const PremiumBackground: React.FC = () => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const uniqueId = useId().replace(/:/g, '')
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDarkRef = useRef(isDark)
  const pathname = usePathname()

  const shouldRender =
    pathname === '/' ||
    (!pathname?.startsWith('/dashboard') &&
      !pathname?.startsWith('/tienda') &&
      !pathname?.startsWith('/login') &&
      !pathname?.startsWith('/cotizador'))

  // guardrail-ok(useEffect): sync theme ref without restarting canvas rAF loop
  useEffect(() => {
    isDarkRef.current = isDark
  }, [isDark])

  // guardrail-ok(useEffect): HTML5 canvas 60fps cosmic constellation simulation + mouse/resize listeners
  useEffect(() => {
    if (!shouldRender) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let animationFrameId: number
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = window.innerWidth
    let height = window.innerHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const isFinePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      !window.matchMedia('(pointer: coarse)').matches

    const mouse = { x: -1000, y: -1000, radius: 220 }
    let caliperAlpha = 0
    let snappedX = -999
    let snappedY = -999

    // Pulsos deterministas bloqueados a los rieles arquitectónicos de paso GRID_PITCH (144px)
    const pulseCount = width < 768 ? 2 : 4
    const railPulses: RailPulse[] = Array.from({ length: pulseCount }, (_, i) => {
      const axis: 'x' | 'y' = i % 2 === 0 ? 'x' : 'y'
      const dir: 1 | -1 = i < 2 ? 1 : -1
      const span = axis === 'x' ? Math.max(width, GRID_PITCH) : Math.max(height, GRID_PITCH)
      return {
        axis,
        lane: 1 + ((i * 2) % 6),
        pos: ((i + 0.35) / pulseCount) * span,
        speed: 0.48 + (i % 3) * 0.14,
        length: 96 + (i % 3) * 18,
        dir,
        accentIndex: i % 2 === 0 ? 0 : 1,
      }
    })

    // Estrellas de campo profundo suaves para dar profundidad sin saturar
    const ambientCount = width < 768 ? 16 : 32
    const ambientStars: AmbientStar[] = Array.from({ length: ambientCount }, (_, i) => ({
      x: ((i * 137.5) % 100) * 0.01 * width,
      y: ((i * 293.7) % 100) * 0.01 * height,
      vx: Math.cos(i * 1.7) * 0.08,
      vy: Math.sin(i * 2.3) * 0.08,
      size: 0.9 + (i % 3) * 0.45,
      phase: i * 0.85,
    }))

    const handleResize = () => {
      if (!canvas) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (isFinePointer && !prefersReducedMotion && containerRef.current) {
        containerRef.current.style.setProperty('--grid-mx', `${e.clientX}px`)
        containerRef.current.style.setProperty('--grid-my', `${e.clientY}px`)
        containerRef.current.style.setProperty('--grid-active', '1')
      }
    }

    const handleMouseLeave = () => {
      mouse.x = -1000
      mouse.y = -1000
      if (containerRef.current) {
        containerRef.current.style.setProperty('--grid-active', '0')
      }
    }

    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true })

    let time = 0

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      const dark = isDarkRef.current
      if (!prefersReducedMotion) {
        time += 0.008
      }

      // 0A. Arcos de astrolabio / compás de plano (vinculan la retícula arquitectónica con el cielo zodiacal)
      const astroX = width * (width < 768 ? 0.8 : 0.74)
      const astroY = height * (width < 768 ? 0.24 : 0.35)
      const outerR = Math.min(width, height) * 0.42
      const innerR = outerR * 0.68
      const astroRot = prefersReducedMotion ? 0 : time * 0.045
      const astroColor = dark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 23, 42, 0.075)'

      ctx.save()
      ctx.strokeStyle = astroColor
      ctx.lineWidth = 0.75
      ctx.beginPath()
      ctx.arc(astroX, astroY, outerR, 0, Math.PI * 2)
      ctx.stroke()

      ctx.save()
      ctx.setLineDash([3, 9])
      ctx.beginPath()
      ctx.arc(astroX, astroY, innerR, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      ctx.beginPath()
      for (let tIdx = 0; tIdx < 24; tIdx++) {
        const theta = astroRot + (tIdx * Math.PI * 2) / 24
        const isMajor = tIdx % 6 === 0
        const tickLen = isMajor ? 9 : 5
        const cosT = Math.cos(theta)
        const sinT = Math.sin(theta)
        ctx.moveTo(astroX + cosT * (outerR - tickLen), astroY + sinT * (outerR - tickLen))
        ctx.lineTo(astroX + cosT * outerR, astroY + sinT * outerR)
      }
      ctx.moveTo(astroX - 9, astroY)
      ctx.lineTo(astroX + 9, astroY)
      ctx.moveTo(astroX, astroY - 9)
      ctx.lineTo(astroX, astroY + 9)
      ctx.stroke()
      ctx.restore()

      // 0B. Pulsos arquitectónicos ultra-sutiles bloqueados a rieles de paso GRID_PITCH
      if (!prefersReducedMotion) {
        for (let pIdx = 0; pIdx < railPulses.length; pIdx++) {
          const pulse = railPulses[pIdx]!
          const span =
            pulse.axis === 'x' ? Math.max(width, GRID_PITCH) : Math.max(height, GRID_PITCH)
          pulse.pos += pulse.speed * pulse.dir
          if (pulse.dir === 1 && pulse.pos - pulse.length > span) {
            pulse.pos = -pulse.length
          } else if (pulse.dir === -1 && pulse.pos + pulse.length < 0) {
            pulse.pos = span + pulse.length
          }

          const head = pulse.pos
          const tail = pulse.pos - pulse.length * pulse.dir
          const pulseRgb = dark
            ? pulse.accentIndex === 0
              ? '56, 189, 248'
              : '52, 211, 153'
            : pulse.accentIndex === 0
              ? '4, 120, 87'
              : '2, 132, 199'
          const peakAlpha = dark ? 0.34 : 0.24

          if (pulse.axis === 'x') {
            const maxRail = Math.max(GRID_PITCH, height)
            const y = ((pulse.lane * GRID_PITCH) % maxRail) + 0.5
            const grad = ctx.createLinearGradient(tail, y, head, y)
            grad.addColorStop(0, `rgba(${pulseRgb}, 0)`)
            grad.addColorStop(0.5, `rgba(${pulseRgb}, ${peakAlpha})`)
            grad.addColorStop(1, `rgba(${pulseRgb}, 0)`)
            ctx.save()
            ctx.strokeStyle = grad
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(tail, y)
            ctx.lineTo(head, y)
            ctx.stroke()

            const midX = (head + tail) * 0.5
            const nearestNodeX = Math.round(midX / GRID_PITCH) * GRID_PITCH
            const nodeDist = Math.abs(midX - nearestNodeX)
            if (nodeDist < 16) {
              const flare = (1 - nodeDist / 16) * (dark ? 0.5 : 0.36)
              ctx.strokeStyle = `rgba(${pulseRgb}, ${flare})`
              ctx.beginPath()
              ctx.moveTo(nearestNodeX - 4.5, y)
              ctx.lineTo(nearestNodeX + 4.5, y)
              ctx.moveTo(nearestNodeX, y - 4.5)
              ctx.lineTo(nearestNodeX, y + 4.5)
              ctx.stroke()
            }
            ctx.restore()
          } else {
            const maxRail = Math.max(GRID_PITCH, width)
            const x = ((pulse.lane * GRID_PITCH) % maxRail) + 0.5
            const grad = ctx.createLinearGradient(x, tail, x, head)
            grad.addColorStop(0, `rgba(${pulseRgb}, 0)`)
            grad.addColorStop(0.5, `rgba(${pulseRgb}, ${peakAlpha})`)
            grad.addColorStop(1, `rgba(${pulseRgb}, 0)`)
            ctx.save()
            ctx.strokeStyle = grad
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(x, tail)
            ctx.lineTo(x, head)
            ctx.stroke()

            const midY = (head + tail) * 0.5
            const nearestNodeY = Math.round(midY / GRID_PITCH) * GRID_PITCH
            const nodeDist = Math.abs(midY - nearestNodeY)
            if (nodeDist < 16) {
              const flare = (1 - nodeDist / 16) * (dark ? 0.5 : 0.36)
              ctx.strokeStyle = `rgba(${pulseRgb}, ${flare})`
              ctx.beginPath()
              ctx.moveTo(x - 4.5, nearestNodeY)
              ctx.lineTo(x + 4.5, nearestNodeY)
              ctx.moveTo(x, nearestNodeY - 4.5)
              ctx.lineTo(x, nearestNodeY + 4.5)
              ctx.stroke()
            }
            ctx.restore()
          }
        }
      }

      // 0C. Caliper arquitectónico acoplado al nodo fiducial más cercano al cursor
      if (isFinePointer && !prefersReducedMotion && width >= 768) {
        let targetAlpha = 0
        if (mouse.x >= 0 && mouse.y >= 0) {
          const targetX = Math.round(mouse.x / GRID_PITCH) * GRID_PITCH
          const targetY = Math.round(mouse.y / GRID_PITCH) * GRID_PITCH
          const dist = Math.hypot(mouse.x - targetX, mouse.y - targetY)
          if (dist < 115) {
            snappedX = targetX
            snappedY = targetY
            targetAlpha = (1 - dist / 115) * 0.9
          }
        }
        caliperAlpha += (targetAlpha - caliperAlpha) * 0.14
        if (caliperAlpha > 0.02) {
          const calColor = dark ? '#38bdf8' : '#047857'
          const r = 10
          const arm = 4
          ctx.save()
          ctx.strokeStyle = calColor
          ctx.lineWidth = 1
          ctx.globalAlpha = caliperAlpha * (dark ? 0.44 : 0.36)
          ctx.beginPath()
          // Esquina superior izquierda
          ctx.moveTo(snappedX - r, snappedY - r + arm)
          ctx.lineTo(snappedX - r, snappedY - r)
          ctx.lineTo(snappedX - r + arm, snappedY - r)
          // Esquina superior derecha
          ctx.moveTo(snappedX + r - arm, snappedY - r)
          ctx.lineTo(snappedX + r, snappedY - r)
          ctx.lineTo(snappedX + r, snappedY - r + arm)
          // Esquina inferior izquierda
          ctx.moveTo(snappedX - r, snappedY + r - arm)
          ctx.lineTo(snappedX - r, snappedY + r)
          ctx.lineTo(snappedX - r + arm, snappedY + r)
          // Esquina inferior derecha
          ctx.moveTo(snappedX + r - arm, snappedY + r)
          ctx.lineTo(snappedX + r, snappedY + r)
          ctx.lineTo(snappedX + r, snappedY + r - arm)
          ctx.stroke()

          ctx.fillStyle = calColor
          ctx.globalAlpha = caliperAlpha * (dark ? 0.34 : 0.3)
          ctx.font = '600 8.5px "JetBrains Mono", monospace'
          ctx.textAlign = 'left'
          const colTag = String(Math.round(snappedX / GRID_PITCH)).padStart(2, '0')
          const rowTag = String(Math.round(snappedY / GRID_PITCH)).padStart(2, '0')
          ctx.fillText(`${colTag}·${rowTag}`, snappedX + 13, snappedY - 9)
          ctx.restore()
        }
      }

      // 1. Renderizar estrellas de campo profundo (ambient stars)
      ctx.fillStyle = dark ? 'rgba(226, 232, 240, 0.25)' : 'rgba(51, 65, 85, 0.18)'
      for (let i = 0; i < ambientStars.length; i++) {
        const s = ambientStars[i]!
        if (!prefersReducedMotion) {
          s.x += s.vx
          s.y += s.vy
          if (s.x < 0) s.x = width
          if (s.x > width) s.x = 0
          if (s.y < 0) s.y = height
          if (s.y > height) s.y = 0
        }
        const twinkle = 0.55 + 0.45 * Math.sin(time * 2.2 + s.phase)
        ctx.globalAlpha = twinkle * (dark ? 0.35 : 0.22)
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // 2. Viaje cósmico de las 12 Casas del Zodíaco: traslación continua + rotación propia + parallax de profundidad
      const isPortrait = width < 768
      const cols = isPortrait ? 3 : 4
      const rows = isPortrait ? 4 : 3
      const cellW = width / cols
      const cellH = height / rows
      const baseScaleRadius = Math.min(cellW, cellH) * (isPortrait ? 0.31 : 0.34)
      const wrapMargin = baseScaleRadius * 1.45
      const spanW = width + wrapMargin * 2
      const spanH = height + wrapMargin * 2

      for (let idx = 0; idx < ZODIAC_CONSTELLATIONS.length; idx++) {
        const constellation = ZODIAC_CONSTELLATIONS[idx]!
        const col = idx % cols
        const row = Math.floor(idx / cols)

        // Capa de profundidad (parallax 3D: cercanas viajan un poco más rápido y se ven levemente mayores)
        const depth = 0.78 + ((idx * 37) % 10) * 0.042
        const scaleRadius = baseScaleRadius * depth

        // Posición inicial distribuida orgánicamente
        const jitterX = Math.sin(idx * 2.1 + 0.5) * (cellW * 0.1)
        const jitterY = Math.cos(idx * 1.7 + 0.3) * (cellH * 0.1)
        const baseX = (col + 0.5) * cellW + jitterX
        const baseY = (row + 0.5) * cellH + jitterY

        // Traslación continua por el cosmos (flujo diagonal sereno con wrap-around suave)
        const travelSpeedX = (11 + (idx % 4) * 3.2) * depth
        const travelSpeedY = (-6.5 - (idx % 3) * 2.4) * depth
        const orbitalWaveX = Math.sin(time * 0.45 + idx * 0.9) * 14 * depth
        const orbitalWaveY = Math.cos(time * 0.38 + idx * 1.15) * 11 * depth

        const rawX = baseX + time * travelSpeedX + orbitalWaveX + wrapMargin
        const rawY = baseY + time * travelSpeedY + orbitalWaveY + wrapMargin
        const centerX = (((rawX % spanW) + spanW) % spanW) - wrapMargin
        const centerY = (((rawY % spanH) + spanH) % spanH) - wrapMargin

        // Fundido suave al entrar/salir por los bordes del cielo
        const edgeDistX = Math.min(centerX + wrapMargin, width + wrapMargin - centerX)
        const edgeDistY = Math.min(centerY + wrapMargin, height + wrapMargin - centerY)
        const edgeFade = Math.min(1, Math.max(0, Math.min(edgeDistX, edgeDistY) / wrapMargin))

        // Rotación astronómica continua alrededor del baricentro de cada constelación
        const rotDir = idx % 2 === 0 ? 1 : -1
        const rotSpeed = (0.055 + (idx % 5) * 0.014) * rotDir
        const angle = prefersReducedMotion ? 0 : time * rotSpeed + idx * 0.42
        const cosA = Math.cos(angle)
        const sinA = Math.sin(angle)

        // Proximidad del mouse al centro de la constelación
        const dxCenter = centerX - mouse.x
        const dyCenter = centerY - mouse.y
        const distCenter = Math.sqrt(dxCenter * dxCenter + dyCenter * dyCenter)
        const hoverFactor =
          distCenter < mouse.radius ? Math.pow(1 - distCenter / mouse.radius, 1.5) : 0

        const baseColor = dark ? constellation.colorDark : constellation.colorLight

        // Calcular posiciones en pantalla de cada estrella aplicando rotación 2D + micro-respiración
        const screenStars: Array<{ x: number; y: number; mag: number }> = []
        for (let sIdx = 0; sIdx < constellation.stars.length; sIdx++) {
          const [nx, ny, mag] = constellation.stars[sIdx]!
          const rx = nx * cosA - ny * sinA
          const ry = nx * sinA + ny * cosA

          // Respiración micro-orbital de cada estrella
          const microX = Math.sin(time * 1.3 + idx + sIdx * 1.9) * 1.4
          const microY = Math.cos(time * 1.1 + idx + sIdx * 2.3) * 1.4

          let sx = centerX + rx * scaleRadius + microX
          let sy = centerY + ry * scaleRadius + microY

          // Sutil atracción/interacción magnética cuando el cursor pasa cerca
          const sdx = sx - mouse.x
          const sdy = sy - mouse.y
          const sDist = Math.sqrt(sdx * sdx + sdy * sdy)
          if (sDist < 140 && sDist > 1) {
            const push = ((140 - sDist) / 140) * 5
            sx += (sdx / sDist) * push
            sy += (sdy / sDist) * push
          }

          screenStars.push({ x: sx, y: sy, mag })
        }

        // 2A. Dibujar las líneas astronómicas de la constelación (sutil en reposo, nítido en hover)
        ctx.save()
        ctx.strokeStyle = baseColor
        ctx.lineWidth = (dark ? 0.75 : 0.7) + hoverFactor * 0.85
        ctx.globalAlpha = ((dark ? 0.12 : 0.085) + hoverFactor * 0.45) * edgeFade
        ctx.beginPath()
        for (let eIdx = 0; eIdx < constellation.edges.length; eIdx++) {
          const [a, b] = constellation.edges[eIdx]!
          const starA = screenStars[a]
          const starB = screenStars[b]
          if (starA && starB) {
            ctx.moveTo(starA.x, starA.y)
            ctx.lineTo(starB.x, starB.y)
          }
        }
        ctx.stroke()
        ctx.restore()

        // 2B. Dibujar cada estrella de la constelación con su magnitud real
        for (let sIdx = 0; sIdx < screenStars.length; sIdx++) {
          const st = screenStars[sIdx]!
          const twinkle = 0.78 + 0.22 * Math.sin(time * 2.8 + idx * 1.3 + sIdx * 2.1)
          const radius = (1.35 + st.mag * 1.45) * (0.9 + depth * 0.12) * (1 + hoverFactor * 0.22)

          // Halo suave para las estrellas principales (Alfa/Beta) o al acercar el mouse
          if (st.mag >= 0.88 || hoverFactor > 0.15) {
            ctx.save()
            ctx.fillStyle = baseColor
            ctx.globalAlpha = ((dark ? 0.18 : 0.12) + hoverFactor * 0.25) * twinkle * edgeFade
            ctx.beginPath()
            ctx.arc(st.x, st.y, radius * 2.9, 0, Math.PI * 2)
            ctx.fill()
            ctx.restore()
          }

          // Núcleo de la estrella
          ctx.save()
          ctx.fillStyle = st.mag >= 0.92 && dark ? '#f8fafc' : baseColor
          ctx.globalAlpha = ((dark ? 0.5 : 0.38) + hoverFactor * 0.42) * twinkle * edgeFade
          ctx.beginPath()
          ctx.arc(st.x, st.y, radius, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        // 2C. Etiqueta astronómica discreta (Glifo + Nombre de la Casa del Zodíaco)
        const labelAlpha = ((dark ? 0.085 : 0.09) + hoverFactor * 0.55) * edgeFade
        ctx.save()
        ctx.font = '600 9px "JetBrains Mono", monospace'
        ctx.fillStyle = dark ? '#cbd5e1' : '#475569'
        ctx.globalAlpha = labelAlpha
        ctx.textAlign = 'center'
        ctx.fillText(
          `${constellation.glyph} ${constellation.name}`,
          centerX,
          centerY + scaleRadius * 0.88
        )
        ctx.restore()
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render)
      }
    }

    render()

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
      cancelAnimationFrame(animationFrameId)
    }
  }, [shouldRender])

  if (!shouldRender) return null

  const baseRail = isDark ? 'rgba(226, 232, 240, 0.055)' : 'rgba(15, 23, 42, 0.065)'
  const baseSubAxis = isDark ? 'rgba(226, 232, 240, 0.032)' : 'rgba(15, 23, 42, 0.042)'
  const baseDiag = isDark ? 'rgba(56, 189, 248, 0.045)' : 'rgba(4, 120, 87, 0.05)'
  const baseFiducial = isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.19)'
  const baseCenter = isDark ? 'rgba(148, 163, 184, 0.11)' : 'rgba(15, 23, 42, 0.11)'

  const lensRail = isDark ? 'rgba(56, 189, 248, 0.26)' : 'rgba(4, 120, 87, 0.22)'
  const lensDiag = isDark ? 'rgba(52, 211, 153, 0.22)' : 'rgba(4, 120, 87, 0.18)'
  const lensFiducial = isDark ? '#38bdf8' : '#047857'
  const lensPin = isDark ? '#34d399' : '#047857'

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none transition-colors duration-300"
      style={{ backgroundColor: isDark ? '#080c14' : '#FAF7F2' }}
    >
      {/* 1A. RETÍCULA ARQUITECTÓNICA DE PLANO (paso 144px: rieles cortados, sub-ejes, diagonal 45° y cruces fiduciales) */}
      <div
        data-cyber-grid="true"
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          maskImage: 'radial-gradient(ellipse 92% 84% at 50% 45%, black 38%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 84% at 50% 45%, black 38%, transparent 100%)',
        }}
      >
        <svg aria-hidden="true" className="h-full w-full">
          <defs>
            <pattern
              id={`${uniqueId}-arch-base`}
              width={GRID_PITCH}
              height={GRID_PITCH}
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 10 0.5 H 134 M 0.5 10 V 134"
                fill="none"
                stroke={baseRail}
                strokeWidth="0.75"
              />
              <path
                d="M 48.5 6 V 138 M 96.5 6 V 138 M 6 48.5 H 138 M 6 96.5 H 138"
                fill="none"
                stroke={baseSubAxis}
                strokeWidth="0.6"
                strokeDasharray="1.5 6.5"
              />
              <path
                d="M 22 122 L 122 22"
                fill="none"
                stroke={baseDiag}
                strokeWidth="0.65"
                strokeDasharray="2 7"
              />
              <path
                d="M 0 0.5 H 6 M 138 0.5 H 144 M 0.5 0 V 6 M 0.5 138 V 144"
                fill="none"
                stroke={baseFiducial}
                strokeWidth="1"
              />
              <path
                d="M 70 72.5 H 75 M 72.5 70 V 75"
                fill="none"
                stroke={baseCenter}
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${uniqueId}-arch-base)`} />
        </svg>
      </div>

      {/* 1B. LUPA ÓPTICA AL CURSOR: revela trazos de construcción 45°/135°, vernier y pines nodales */}
      <div className="exe-arch-lens absolute inset-0" aria-hidden="true">
        <svg aria-hidden="true" className="h-full w-full">
          <defs>
            <pattern
              id={`${uniqueId}-arch-lens`}
              width={GRID_PITCH}
              height={GRID_PITCH}
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 0.5 H 144 M 0.5 0 V 144 M 24.5 0 V 4 M 48.5 0 V 6 M 72.5 0 V 4 M 96.5 0 V 6 M 120.5 0 V 4 M 0 24.5 H 4 M 0 48.5 H 6 M 0 72.5 H 4 M 0 96.5 H 6 M 0 120.5 H 4"
                fill="none"
                stroke={lensRail}
                strokeWidth="0.75"
              />
              <path
                d="M 14 14 L 130 130 M 130 14 L 14 130"
                fill="none"
                stroke={lensDiag}
                strokeWidth="0.7"
                strokeDasharray="3 5"
              />
              <path
                d="M 0 0.5 H 8 M 136 0.5 H 144 M 0.5 0 V 8 M 0.5 136 V 144"
                fill="none"
                stroke={lensFiducial}
                strokeWidth="1.2"
              />
              <circle cx="0.5" cy="0.5" r="1.8" fill={lensPin} />
              <circle cx="143.5" cy="0.5" r="1.8" fill={lensPin} />
              <circle cx="0.5" cy="143.5" r="1.8" fill={lensPin} />
              <circle cx="143.5" cy="143.5" r="1.8" fill={lensPin} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${uniqueId}-arch-lens)`} />
        </svg>
      </div>

      {/* 2. GLOW ATMOSFÉRICO CONTINUO SIN CORTES HORIZONTALES */}
      <div
        className="cyber-horizon-glow absolute -top-48 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] rounded-full blur-[160px] transition-opacity duration-300"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(6, 182, 212, 0.06) 0%, rgba(139, 92, 246, 0.04) 45%, transparent 72%)'
            : 'radial-gradient(circle, rgba(14, 116, 144, 0.045) 0%, rgba(124, 58, 237, 0.03) 45%, transparent 72%)',
        }}
      />

      {/* 3. CANVAS DE LAS 12 CONSTELACIONES DEL ZODÍACO */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  )
}

export default PremiumBackground
