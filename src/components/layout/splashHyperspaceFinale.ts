/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * splashHyperspaceFinale: Motor Canvas 2D cinematográfico de alta precisión.
 * - Campo estelar warp orgánico Halton de baja discrepancia (260 micro-filamentos).
 * - Paleta ejecutiva unificada: Champán 24K + Zafiro Hielo + Platino (cero neones).
 * - 3 cascadas tipo sauce (willow) de seda en esfera de Fibonacci sin anillos wireframe.
 * - Render sincrónico en frame 0 al invocar `triggerFinale()`.
 */

export const FINALE_LEAD_IN_MS = 340
export const FINALE_TAIL_MS = 1480

const TOTAL_FINALE_MS = FINALE_LEAD_IN_MS + FINALE_TAIL_MS
const FOV = 520

const STAR_COUNT = 260
const TRAIL_MAX_POINTS = 10
const EMBERS_PER_CASCADE = 44
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

interface HaltonStar {
  angle: number
  radialBand: number
  progress: number
  magnitude: number
  isGold: boolean
}

interface Vec3 {
  x: number
  y: number
  z: number
}

interface WillowEmber {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  tailRgba: string
  midColor: string
  tipColor: string
  life: number
  maxLife: number
  phase: number
  trail: Vec3[]
}

interface CoreBloom {
  x: number
  y: number
  z: number
  life: number
  maxLife: number
  color: string
}

interface CascadeSpec {
  delayMs: number
  x: number
  y: number
  z: number
  tailRgba: string
  midColor: string
  tipColor: string
  bloomColor: string
  speed: number
}

const CASCADE_SCHEDULE: readonly CascadeSpec[] = [
  {
    delayMs: 460,
    x: 0,
    y: -150,
    z: 440,
    tailRgba: 'rgba(184,137,56,0)',
    midColor: '#e5c17b',
    tipColor: '#fffdf5',
    bloomColor: 'rgba(229,193,123,0.42)',
    speed: 8.6,
  },
  {
    delayMs: 620,
    x: -235,
    y: -65,
    z: 470,
    tailRgba: 'rgba(56,189,248,0)',
    midColor: '#bae6fd',
    tipColor: '#ffffff',
    bloomColor: 'rgba(186,230,253,0.34)',
    speed: 7.8,
  },
  {
    delayMs: 620,
    x: 235,
    y: -65,
    z: 470,
    tailRgba: 'rgba(201,169,110,0)',
    midColor: '#f3e5c8',
    tipColor: '#ffffff',
    bloomColor: 'rgba(243,229,200,0.36)',
    speed: 7.8,
  },
]

function halton(index: number, base: number): number {
  let result = 0
  let f = 1 / base
  let i = index
  while (i > 0) {
    result += f * (i % base)
    i = Math.floor(i / base)
    f /= base
  }
  return result
}

function createHaltonStarfield(): HaltonStar[] {
  const list: HaltonStar[] = []
  for (let i = 1; i <= STAR_COUNT; i++) {
    const angle = halton(i, 2) * Math.PI * 2 + halton(i, 5) * 0.4
    const radialBand = 0.22 + halton(i, 3) * 0.88
    const progress = halton(i, 7)
    const magnitude = i % 4 === 0 ? 1.35 : 0.65 + (i % 3) * 0.18
    const isGold = i % 4 === 0 || i % 7 === 0
    list.push({
      angle,
      radialBand,
      progress,
      magnitude,
      isGold,
    })
  }
  return list
}

export interface SplashCanvasEngine {
  triggerFinale: () => void
  stop: () => void
}

export function startSplashCanvasEngine(canvas: HTMLCanvasElement): SplashCanvasEngine {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return {
      triggerFinale: () => undefined,
      stop: () => undefined,
    }
  }

  let width = window.innerWidth || 1280
  let height = window.innerHeight || 800
  let dpr = Math.min(window.devicePixelRatio || 1, 2.5)
  let cx = width / 2
  let cy = height / 2

  const resize = () => {
    width = window.innerWidth || 1280
    height = window.innerHeight || 800
    dpr = Math.min(window.devicePixelRatio || 1, 2.5)
    cx = width / 2
    cy = height / 2
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = true
  }

  resize()
  window.addEventListener('resize', resize)

  const stars: HaltonStar[] = createHaltonStarfield()
  const embers: WillowEmber[] = []
  const coreBlooms: CoreBloom[] = []
  const detonatedCascades = new Set<number>()

  let finaleActive = false
  let finaleStart = 0
  let lastFrameTime = performance.now()
  let rafId = 0
  let stopped = false

  const detonateCascade = (cascade: CascadeSpec) => {
    coreBlooms.push({
      x: cascade.x,
      y: cascade.y,
      z: cascade.z,
      life: 0,
      maxLife: 420,
      color: cascade.bloomColor,
    })

    for (let i = 0; i < EMBERS_PER_CASCADE; i++) {
      const yNorm = 1 - (i / (EMBERS_PER_CASCADE - 1)) * 2
      const ringR = Math.sqrt(Math.max(0, 1 - yNorm * yNorm))
      const theta = GOLDEN_ANGLE * i
      const layerMod = 0.94 + (i % 3) * 0.055
      const speed = cascade.speed * layerMod

      const vx = Math.cos(theta) * ringR * speed
      const vy = yNorm * speed - 0.55
      const vz = Math.sin(theta) * ringR * speed

      embers.push({
        x: cascade.x,
        y: cascade.y,
        z: cascade.z,
        vx,
        vy,
        vz,
        tailRgba: cascade.tailRgba,
        midColor: cascade.midColor,
        tipColor: cascade.tipColor,
        life: 0,
        maxLife: 980 + (i % 4) * 75,
        phase: i * 0.73,
        trail: [{ x: cascade.x, y: cascade.y, z: cascade.z }],
      })
    }
  }

  const renderFrame = (now: number) => {
    if (stopped) return

    const rawDtMs = Math.min(48, Math.max(4, now - lastFrameTime))
    const dt = rawDtMs / 16.6667
    lastFrameTime = now

    ctx.clearRect(0, 0, width, height)

    const diag = Math.hypot(cx, cy)
    const innerClearR = Math.min(cx, cy) * 0.22

    if (!finaleActive) {
      // Fase ambiental: polvo astronómico champán y platino muy sutil
      ctx.save()
      ctx.globalCompositeOperation = 'source-over'
      for (let i = 0; i < stars.length; i += 4) {
        const star = stars[i]!
        star.progress = (star.progress + 0.0009 * dt) % 1
        const rNorm = Math.pow(star.progress, 2.0)
        const rad = innerClearR * 1.45 + rNorm * (diag - innerClearR * 1.45)
        const sx = cx + Math.cos(star.angle) * rad
        const sy = cy + Math.sin(star.angle) * rad
        ctx.globalAlpha = 0.08 + rNorm * 0.16
        ctx.fillStyle = star.isGold ? '#e2be78' : '#bae6fd'
        ctx.beginPath()
        ctx.arc(sx, sy, 0.75 + rNorm * 0.55, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
      rafId = window.requestAnimationFrame(renderFrame)
      return
    }

    const finaleElapsed = now - finaleStart
    const fadeOutWindow = 320
    const fadeStart = TOTAL_FINALE_MS - fadeOutWindow
    const masterAlpha =
      finaleElapsed > fadeStart ? Math.max(0, 1 - (finaleElapsed - fadeStart) / fadeOutWindow) : 1

    // Curva cinematográfica de impulso warp (aceleración suave -> planeo de llegada)
    let warpFactor: number
    if (finaleElapsed <= 620) {
      warpFactor = 0.3 + (finaleElapsed / 620) * 0.7
    } else {
      const decelT = Math.min(1, (finaleElapsed - 620) / 1050)
      warpFactor = Math.max(0.12, 1 - Math.pow(decelT, 1.5) * 0.88)
    }

    const streakFade =
      finaleElapsed < 1180 ? 1 : Math.max(0, 1 - (finaleElapsed - 1180) / (TOTAL_FINALE_MS - 1180))

    // --- CAPA A: Campo estelar warp Halton + cascadas willow en source-over (color fiel, sin lavado) ---
    ctx.save()
    ctx.globalCompositeOperation = 'source-over'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // 1. 260 micro-filamentos astronómicos Halton en 2 tonos (Champán 24K + Zafiro Hielo/Platino)
    if (streakFade > 0.01) {
      for (const star of stars) {
        star.progress += (0.011 + warpFactor * 0.022) * (0.82 + star.magnitude * 0.25) * dt
        if (star.progress >= 1) {
          if (finaleElapsed < 1280) {
            star.progress %= 1
          } else {
            continue
          }
        }

        const rNorm = Math.pow(star.progress, 2.15)
        const maxR = diag * (0.82 + star.radialBand * 0.34)
        const minR = innerClearR * (0.78 + star.radialBand * 0.45)
        const rHead = minR + rNorm * (maxR - minR)
        const streakLen =
          (18 + rNorm * 165) * (0.45 + warpFactor * 0.65) * (0.75 + star.magnitude * 0.3)
        const rTail = Math.max(minR * 0.85, rHead - streakLen)

        const cosA = Math.cos(star.angle)
        const sinA = Math.sin(star.angle)
        const tx = cx + cosA * rTail
        const ty = cy + sinA * rTail
        const hx = cx + cosA * rHead
        const hy = cy + sinA * rHead

        const grad = ctx.createLinearGradient(tx, ty, hx, hy)
        if (star.isGold) {
          grad.addColorStop(0, 'rgba(180,130,56,0)')
          grad.addColorStop(0.68, '#e2be78')
          grad.addColorStop(1, '#fffbeb')
        } else {
          grad.addColorStop(0, 'rgba(14,116,144,0)')
          grad.addColorStop(0.62, '#38bdf8')
          grad.addColorStop(0.84, '#bae6fd')
          grad.addColorStop(1, '#f8fafc')
        }

        const alpha =
          Math.sin(Math.min(1, star.progress * 1.15) * Math.PI * 0.88) *
          (0.35 + rNorm * 0.6) *
          streakFade *
          masterAlpha
        if (alpha <= 0.01) continue

        ctx.globalAlpha = Math.min(0.95, alpha)
        ctx.strokeStyle = grad
        ctx.lineWidth = (0.45 + rNorm * 1.05) * star.magnitude
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx, hy)
        ctx.stroke()
      }
    }

    // 2. Detonación de las 3 cascadas willow en Champán y Platino (cero anillos wireframe)
    CASCADE_SCHEDULE.forEach((cascade, idx) => {
      if (!detonatedCascades.has(idx) && finaleElapsed >= cascade.delayMs) {
        detonatedCascades.add(idx)
        detonateCascade(cascade)
      }
    })

    // 3. Trazos curvos continuos de 10 nodos (efecto bengala champán en cámara lenta)
    const drag = Math.pow(0.958, dt)
    for (let i = embers.length - 1; i >= 0; i--) {
      const ember = embers[i]!
      ember.life += rawDtMs
      if (ember.life >= ember.maxLife) {
        embers.splice(i, 1)
        continue
      }

      ember.vx *= drag
      ember.vy = ember.vy * drag + 0.115 * dt
      ember.vz *= drag

      ember.x += ember.vx * dt
      ember.y += ember.vy * dt
      ember.z += ember.vz * dt

      ember.trail.push({ x: ember.x, y: ember.y, z: ember.z })
      if (ember.trail.length > TRAIL_MAX_POINTS) {
        ember.trail.shift()
      }

      const lifeRatio = 1 - ember.life / ember.maxLife
      const fade = Math.pow(lifeRatio, 0.82) * masterAlpha

      if (ember.trail.length >= 2) {
        const first = ember.trail[0]!
        const last = ember.trail[ember.trail.length - 1]!
        const sFirst = FOV / Math.max(40, first.z)
        const sLast = FOV / Math.max(40, last.z)
        const x0 = cx + first.x * sFirst
        const y0 = cy + first.y * sFirst
        const x1 = cx + last.x * sLast
        const y1 = cy + last.y * sLast

        const grad = ctx.createLinearGradient(x0, y0, x1, y1)
        grad.addColorStop(0, ember.tailRgba)
        grad.addColorStop(0.7, ember.midColor)
        grad.addColorStop(1, ember.tipColor)

        ctx.globalAlpha = Math.min(0.95, fade * 0.92)
        ctx.strokeStyle = grad
        ctx.lineWidth = 0.85
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        for (let j = 1; j < ember.trail.length; j++) {
          const pt = ember.trail[j]!
          const sc = FOV / Math.max(40, pt.z)
          ctx.lineTo(cx + pt.x * sc, cy + pt.y * sc)
        }
        ctx.stroke()

        // Destello microscópico suave en la punta de cada hebra
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.03 + ember.phase)
        ctx.globalAlpha = Math.min(1, fade * twinkle * 0.92)
        ctx.fillStyle = ember.tipColor
        ctx.beginPath()
        ctx.arc(x1, y1, 0.85, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    ctx.restore()

    // --- CAPA B: Susurro óptico horizontal y micro-blooms suaves en lighter ---
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    if (finaleElapsed < 520) {
      const peak = 160
      const horizonT =
        finaleElapsed < peak
          ? finaleElapsed / peak
          : Math.max(0, 1 - (finaleElapsed - peak) / (520 - peak))

      const glowR = Math.max(width, height) * 0.24
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR)
      coreGrad.addColorStop(0, 'rgba(226,190,120,0.18)')
      coreGrad.addColorStop(0.45, 'rgba(56,189,248,0.14)')
      coreGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalAlpha = horizonT * masterAlpha
      ctx.fillStyle = coreGrad
      ctx.beginPath()
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2)
      ctx.fill()

      const flareSpan = width * 0.68
      const flareGrad = ctx.createLinearGradient(cx - flareSpan / 2, cy, cx + flareSpan / 2, cy)
      flareGrad.addColorStop(0, 'rgba(56,189,248,0)')
      flareGrad.addColorStop(0.32, 'rgba(186,230,253,0.45)')
      flareGrad.addColorStop(0.5, 'rgba(255,253,245,0.95)')
      flareGrad.addColorStop(0.68, 'rgba(226,190,120,0.45)')
      flareGrad.addColorStop(1, 'rgba(226,190,120,0)')
      ctx.globalAlpha = horizonT * 0.45 * masterAlpha
      ctx.fillStyle = flareGrad
      ctx.fillRect(cx - flareSpan / 2, cy - 0.5, flareSpan, 1)
    }

    for (let i = coreBlooms.length - 1; i >= 0; i--) {
      const bloom = coreBlooms[i]!
      bloom.life += rawDtMs
      if (bloom.life >= bloom.maxLife) {
        coreBlooms.splice(i, 1)
        continue
      }
      const p = bloom.life / bloom.maxLife
      const scale = FOV / Math.max(40, bloom.z)
      const bx = cx + bloom.x * scale
      const by = cy + bloom.y * scale
      const radius = 24 + p * 74
      const grad = ctx.createRadialGradient(bx, by, 0, bx, by, radius)
      grad.addColorStop(0, bloom.color)
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalAlpha = (1 - p) * (1 - p) * 0.65 * masterAlpha
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(bx, by, radius, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
    rafId = window.requestAnimationFrame(renderFrame)
  }

  const triggerFinale = () => {
    if (finaleActive || stopped) return
    finaleActive = true
    finaleStart = performance.now()
    lastFrameTime = finaleStart - 16.67
    window.cancelAnimationFrame(rafId)
    renderFrame(finaleStart)
  }

  rafId = window.requestAnimationFrame(renderFrame)

  return {
    triggerFinale,
    stop: () => {
      stopped = true
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      ctx.clearRect(0, 0, width, height)
    },
  }
}
