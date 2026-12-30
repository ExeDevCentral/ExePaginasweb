/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * splashHyperspaceFinale: Motor Canvas 2D cinematográfico de alta precisión.
 * - Campo estelar warp orgánico Halton de baja discrepancia (260 micro-filamentos) con curva C1 suave.
 * - Paleta ejecutiva unificada: Champán 24K + Zafiro Hielo + Platino + Ámbar Imperial.
 * - 3 cascadas tipo sauce (willow) de seda en esfera de Fibonacci (mantenidas activas).
 * - Pirotecnia escultórica y rotatoria coreografiada:
 *   · Cruz de Cristo arriba al centro (dorado 24K + marfil radiante).
 *   · Dragón (costado izquierdo) y Caballo encabritado (costado derecho).
 *   · Círculos y triángulos giratorios en los costados con estelas curvas.
 * - Render sincrónico en frame 0 al invocar `triggerFinale()`.
 */

export const FINALE_LEAD_IN_MS = 340
export const FINALE_TAIL_MS = 2500

const TOTAL_FINALE_MS = FINALE_LEAD_IN_MS + FINALE_TAIL_MS
const FOV = 520

const STAR_COUNT = 260
const TRAIL_MAX_POINTS = 10
const SCULPTURAL_TRAIL_MAX = 8
const EMBERS_PER_CASCADE = 44
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

interface HaltonStar {
  angle: number
  radialBand: number
  progress: number
  magnitude: number
  isGold: boolean
}

interface Vec2 {
  x: number
  y: number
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
  isScreenSpace?: boolean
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

export type SculpturalShapeKind =
  'christ-cross' | 'dragon' | 'horse' | 'spinning-circle' | 'spinning-triangle'

interface SculpturalPoint {
  x: number
  y: number
  strokeIdx: number
  isAccent?: boolean
}

interface SculpturalSpec {
  kind: SculpturalShapeKind
  delayMs: number
  nx: number
  ny: number
  scaleFactor: number
  angularSpeed: number
  durationMs: number
  strokeColor: string
  emberColor: string
  tipColor: string
  bloomColor: string
}

interface SculpturalParticle {
  tx: number
  ty: number
  strokeIdx: number
  isAccent: boolean
  phase: number
  driftX: number
  driftY: number
  trail: Vec2[]
}

interface ActiveSculpturalBurst {
  spec: SculpturalSpec
  life: number
  angle: number
  particles: SculpturalParticle[]
}

interface GlitterSpark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  phase: number
  color: string
  spriteKey: GlowSpriteKey
}

type GlowSpriteKey = 'gold' | 'ice' | 'amber' | 'ivory'

function createGlowSprite(
  coreColor: string,
  midColor: string,
  outerRgba: string
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const size = 48
  const half = size / 2
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const octx = off.getContext('2d')
  if (!octx) return null

  const grad = octx.createRadialGradient(half, half, 0, half, half, half)
  grad.addColorStop(0, coreColor)
  grad.addColorStop(0.22, midColor)
  grad.addColorStop(0.55, outerRgba)
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  octx.fillStyle = grad
  octx.fillRect(0, 0, size, size)
  return off
}

function drawStarGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  armLen: number,
  alpha: number,
  tintColor: string
): void {
  if (alpha <= 0.02 || armLen <= 1) return
  ctx.save()
  ctx.translate(x, y)

  // Agujas de difracción de 4 puntas (destello óptico fino)
  const hGrad = ctx.createLinearGradient(-armLen, 0, armLen, 0)
  hGrad.addColorStop(0, 'rgba(255,255,255,0)')
  hGrad.addColorStop(0.35, tintColor)
  hGrad.addColorStop(0.5, '#ffffff')
  hGrad.addColorStop(0.65, tintColor)
  hGrad.addColorStop(1, 'rgba(255,255,255,0)')

  ctx.globalAlpha = alpha * 0.88
  ctx.strokeStyle = hGrad
  ctx.lineWidth = 0.95
  ctx.beginPath()
  ctx.moveTo(-armLen, 0)
  ctx.lineTo(armLen, 0)
  ctx.stroke()

  const vGrad = ctx.createLinearGradient(0, -armLen, 0, armLen)
  vGrad.addColorStop(0, 'rgba(255,255,255,0)')
  vGrad.addColorStop(0.35, tintColor)
  vGrad.addColorStop(0.5, '#ffffff')
  vGrad.addColorStop(0.65, tintColor)
  vGrad.addColorStop(1, 'rgba(255,255,255,0)')

  ctx.strokeStyle = vGrad
  ctx.beginPath()
  ctx.moveTo(0, -armLen)
  ctx.lineTo(0, armLen)
  ctx.stroke()

  // Núcleo incandescente central
  ctx.globalAlpha = Math.min(1, alpha)
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(0, 0, Math.max(0.85, armLen * 0.14), 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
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

const SCULPTURAL_SCHEDULE: readonly SculpturalSpec[] = [
  // Arriba al centro: Cruz de Cristo radiante en oro 24K y marfil
  {
    kind: 'christ-cross',
    delayMs: 390,
    nx: 0,
    ny: -0.27,
    scaleFactor: 1.18,
    angularSpeed: 0,
    durationMs: 2180,
    strokeColor: 'rgba(245, 208, 122, 0.34)',
    emberColor: '#f5d07a',
    tipColor: '#fffdf5',
    bloomColor: 'rgba(245, 208, 122, 0.52)',
  },
  // Costado izquierdo medio: Dragón celestial
  {
    kind: 'dragon',
    delayMs: 560,
    nx: -0.32,
    ny: -0.05,
    scaleFactor: 1.12,
    angularSpeed: 0,
    durationMs: 2050,
    strokeColor: 'rgba(251, 191, 36, 0.30)',
    emberColor: '#fbbf24',
    tipColor: '#fff7ed',
    bloomColor: 'rgba(251, 146, 60, 0.42)',
  },
  // Costado derecho medio: Caballo encabritado
  {
    kind: 'horse',
    delayMs: 560,
    nx: 0.32,
    ny: -0.05,
    scaleFactor: 1.12,
    angularSpeed: 0,
    durationMs: 2050,
    strokeColor: 'rgba(186, 230, 253, 0.30)',
    emberColor: '#93c5fd',
    tipColor: '#ffffff',
    bloomColor: 'rgba(186, 230, 253, 0.44)',
  },
  // Costado izquierdo inferior: Círculo giratorio
  {
    kind: 'spinning-circle',
    delayMs: 490,
    nx: -0.35,
    ny: 0.24,
    scaleFactor: 0.84,
    angularSpeed: 2.45,
    durationMs: 2050,
    strokeColor: 'rgba(243, 229, 200, 0.22)',
    emberColor: '#f3e5c8',
    tipColor: '#fffdf5',
    bloomColor: 'rgba(243, 229, 200, 0.38)',
  },
  // Costado derecho inferior: Triángulo giratorio
  {
    kind: 'spinning-triangle',
    delayMs: 490,
    nx: 0.35,
    ny: 0.24,
    scaleFactor: 0.88,
    angularSpeed: -2.15,
    durationMs: 2050,
    strokeColor: 'rgba(229, 193, 123, 0.26)',
    emberColor: '#e5c17b',
    tipColor: '#fffdf5',
    bloomColor: 'rgba(229, 193, 123, 0.40)',
  },
  // Costado izquierdo superior: Triángulo giratorio
  {
    kind: 'spinning-triangle',
    delayMs: 740,
    nx: -0.34,
    ny: -0.3,
    scaleFactor: 0.78,
    angularSpeed: 2.0,
    durationMs: 1850,
    strokeColor: 'rgba(125, 211, 252, 0.26)',
    emberColor: '#7dd3fc',
    tipColor: '#ffffff',
    bloomColor: 'rgba(125, 211, 252, 0.38)',
  },
  // Costado derecho superior: Círculo giratorio
  {
    kind: 'spinning-circle',
    delayMs: 740,
    nx: 0.34,
    ny: -0.3,
    scaleFactor: 0.78,
    angularSpeed: -2.35,
    durationMs: 1850,
    strokeColor: 'rgba(229, 193, 123, 0.22)',
    emberColor: '#e5c17b',
    tipColor: '#fffdf5',
    bloomColor: 'rgba(229, 193, 123, 0.38)',
  },
]

function samplePolyline(
  pts: readonly Vec2[],
  count: number,
  strokeIdx: number,
  isAccent = false
): SculpturalPoint[] {
  if (pts.length === 0) return []
  if (pts.length === 1) {
    return [{ x: pts[0]!.x, y: pts[0]!.y, strokeIdx, isAccent }]
  }

  const segLens: number[] = []
  let totalLen = 0
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1]!.x - pts[i]!.x, pts[i + 1]!.y - pts[i]!.y)
    segLens.push(len)
    totalLen += len
  }
  if (totalLen <= 0.0001) return []

  const result: SculpturalPoint[] = []
  const denom = Math.max(1, count - 1)
  for (let s = 0; s < count; s++) {
    const targetDist = (s / denom) * totalLen
    let acc = 0
    for (let i = 0; i < segLens.length; i++) {
      const segLen = segLens[i]!
      if (acc + segLen >= targetDist || i === segLens.length - 1) {
        const localT = segLen > 0 ? Math.min(1, Math.max(0, (targetDist - acc) / segLen)) : 0
        const a = pts[i]!
        const b = pts[i + 1]!
        result.push({
          x: a.x + (b.x - a.x) * localT,
          y: a.y + (b.y - a.y) * localT,
          strokeIdx,
          isAccent,
        })
        break
      }
      acc += segLen
    }
  }
  return result
}

function buildChristCrossPoints(): SculpturalPoint[] {
  const vertical = samplePolyline(
    [
      { x: 0, y: -1.0 },
      { x: 0, y: 1.28 },
    ],
    24,
    0
  )
  const horizontal = samplePolyline(
    [
      { x: -0.78, y: -0.32 },
      { x: 0.78, y: -0.32 },
    ],
    18,
    1
  )
  return [...vertical, ...horizontal]
}

function buildDragonPoints(): SculpturalPoint[] {
  const body = samplePolyline(
    [
      { x: 0.56, y: -0.56 },
      { x: 0.36, y: -0.72 },
      { x: 0.1, y: -0.6 },
      { x: -0.08, y: -0.3 },
      { x: -0.02, y: 0.04 },
      { x: 0.24, y: 0.26 },
      { x: 0.14, y: 0.54 },
      { x: -0.22, y: 0.66 },
      { x: -0.58, y: 0.5 },
      { x: -0.8, y: 0.2 },
      { x: -0.9, y: -0.06 },
    ],
    24,
    0
  )
  const snout = samplePolyline(
    [
      { x: 0.48, y: -0.64 },
      { x: 0.76, y: -0.66 },
      { x: 0.94, y: -0.54 },
      { x: 0.8, y: -0.46 },
    ],
    7,
    1,
    true
  )
  const jaw = samplePolyline(
    [
      { x: 0.56, y: -0.52 },
      { x: 0.8, y: -0.38 },
      { x: 0.9, y: -0.42 },
    ],
    5,
    2,
    true
  )
  const horns = samplePolyline(
    [
      { x: 0.34, y: -0.96 },
      { x: 0.48, y: -0.68 },
      { x: 0.2, y: -0.88 },
    ],
    6,
    3,
    true
  )
  const wing = samplePolyline(
    [
      { x: -0.06, y: -0.34 },
      { x: -0.4, y: -0.76 },
      { x: -0.78, y: -0.64 },
      { x: -0.54, y: -0.34 },
      { x: -0.66, y: -0.18 },
      { x: -0.3, y: -0.14 },
    ],
    13,
    4
  )
  const claw = samplePolyline(
    [
      { x: 0.04, y: -0.06 },
      { x: 0.32, y: -0.04 },
      { x: 0.44, y: 0.06 },
    ],
    4,
    5,
    true
  )
  const tailFork = samplePolyline(
    [
      { x: -1.04, y: -0.22 },
      { x: -0.9, y: -0.06 },
      { x: -1.0, y: 0.12 },
    ],
    5,
    6,
    true
  )
  return [...body, ...snout, ...jaw, ...horns, ...wing, ...claw, ...tailFork]
}

function buildHorsePoints(): SculpturalPoint[] {
  const head = samplePolyline(
    [
      { x: -0.22, y: -0.82 },
      { x: -0.3, y: -0.98 },
      { x: -0.36, y: -0.82 },
      { x: -0.64, y: -0.62 },
      { x: -0.66, y: -0.5 },
      { x: -0.5, y: -0.48 },
      { x: -0.36, y: -0.56 },
    ],
    12,
    0,
    true
  )
  const neckAndBack = samplePolyline(
    [
      { x: -0.22, y: -0.82 },
      { x: -0.02, y: -0.58 },
      { x: 0.1, y: -0.24 },
      { x: 0.4, y: -0.14 },
      { x: 0.58, y: 0.04 },
      { x: 0.56, y: 0.34 },
    ],
    13,
    1
  )
  const mane = samplePolyline(
    [
      { x: -0.16, y: -0.78 },
      { x: 0.06, y: -0.66 },
      { x: 0.16, y: -0.44 },
      { x: 0.26, y: -0.28 },
    ],
    7,
    2,
    true
  )
  const chestAndBelly = samplePolyline(
    [
      { x: -0.36, y: -0.56 },
      { x: -0.24, y: -0.24 },
      { x: -0.18, y: 0.02 },
      { x: 0.14, y: 0.16 },
      { x: 0.42, y: 0.24 },
    ],
    10,
    3
  )
  const frontLegA = samplePolyline(
    [
      { x: -0.2, y: -0.02 },
      { x: -0.52, y: 0.06 },
      { x: -0.66, y: 0.32 },
    ],
    6,
    4
  )
  const frontLegB = samplePolyline(
    [
      { x: -0.12, y: 0.06 },
      { x: -0.36, y: 0.22 },
      { x: -0.42, y: 0.48 },
    ],
    6,
    5
  )
  const hindLegA = samplePolyline(
    [
      { x: 0.56, y: 0.34 },
      { x: 0.44, y: 0.64 },
      { x: 0.36, y: 0.9 },
    ],
    6,
    6
  )
  const hindLegB = samplePolyline(
    [
      { x: 0.44, y: 0.26 },
      { x: 0.64, y: 0.58 },
      { x: 0.72, y: 0.86 },
    ],
    6,
    7
  )
  const tail = samplePolyline(
    [
      { x: 0.58, y: 0.04 },
      { x: 0.84, y: 0.18 },
      { x: 0.96, y: 0.46 },
      { x: 0.86, y: 0.72 },
    ],
    8,
    8,
    true
  )
  return [
    ...head,
    ...neckAndBack,
    ...mane,
    ...chestAndBelly,
    ...frontLegA,
    ...frontLegB,
    ...hindLegA,
    ...hindLegB,
    ...tail,
  ]
}

function buildSpinningCirclePoints(): SculpturalPoint[] {
  const pts: SculpturalPoint[] = []
  const outerCount = 22
  for (let i = 0; i < outerCount; i++) {
    const a = (i / outerCount) * Math.PI * 2
    pts.push({
      x: Math.cos(a),
      y: Math.sin(a),
      strokeIdx: 0,
      isAccent: i % 4 === 0,
    })
  }
  const innerCount = 14
  for (let i = 0; i < innerCount; i++) {
    const a = (i / innerCount) * Math.PI * 2 + 0.25
    pts.push({
      x: Math.cos(a) * 0.56,
      y: Math.sin(a) * 0.56,
      strokeIdx: 1,
      isAccent: i % 3 === 0,
    })
  }
  return pts
}

function buildSpinningTrianglePoints(): SculpturalPoint[] {
  const outerVerts: Vec2[] = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3
    return { x: Math.cos(a), y: Math.sin(a) }
  })
  const outerLoop = [...outerVerts, outerVerts[0]!]
  const outer = samplePolyline(outerLoop, 28, 0, false)

  const innerVerts: Vec2[] = [0, 1, 2].map((i) => {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 3
    return { x: Math.cos(a) * 0.48, y: Math.sin(a) * 0.48 }
  })
  const innerLoop = [...innerVerts, innerVerts[0]!]
  const inner = samplePolyline(innerLoop, 13, 1, true)
  return [...outer, ...inner]
}

function buildShapePoints(kind: SculpturalShapeKind): SculpturalPoint[] {
  switch (kind) {
    case 'christ-cross':
      return buildChristCrossPoints()
    case 'dragon':
      return buildDragonPoints()
    case 'horse':
      return buildHorsePoints()
    case 'spinning-circle':
      return buildSpinningCirclePoints()
    case 'spinning-triangle':
      return buildSpinningTrianglePoints()
  }
}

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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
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
  let dpr = Math.min(window.devicePixelRatio || 1, 2)
  let cx = width / 2
  let cy = height / 2

  const resize = () => {
    width = window.innerWidth || 1280
    height = window.innerHeight || 800
    dpr = Math.min(window.devicePixelRatio || 1, 2)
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
  const sculpturalBursts: ActiveSculpturalBurst[] = []
  const glitterSparks: GlitterSpark[] = []
  const detonatedCascades = new Set<number>()
  const detonatedSculpturals = new Set<number>()
  let glitterSpawnCursor = 0

  // Sprites de halo óptico pre-renderizados (100% GPU-friendly sin ctx.filter)
  const glowSprites: Record<GlowSpriteKey, HTMLCanvasElement | null> = {
    gold: createGlowSprite('#fffdf5', 'rgba(245, 208, 122, 0.72)', 'rgba(217, 169, 78, 0.22)'),
    ice: createGlowSprite('#ffffff', 'rgba(147, 210, 252, 0.72)', 'rgba(56, 189, 248, 0.22)'),
    amber: createGlowSprite('#fff7ed', 'rgba(251, 191, 36, 0.75)', 'rgba(249, 115, 22, 0.22)'),
    ivory: createGlowSprite('#ffffff', 'rgba(248, 240, 220, 0.70)', 'rgba(229, 193, 123, 0.20)'),
  }

  const spriteForSculptural = (kind: SculpturalShapeKind, emberColor: string): GlowSpriteKey => {
    if (kind === 'dragon') return 'amber'
    if (kind === 'horse' || emberColor.startsWith('#7d') || emberColor.startsWith('#93')) {
      return 'ice'
    }
    if (kind === 'christ-cross') return 'gold'
    return 'ivory'
  }

  const drawHalo = (key: GlowSpriteKey, x: number, y: number, diameter: number, alpha: number) => {
    const sprite = glowSprites[key]
    if (!sprite || alpha <= 0.015) return
    const half = diameter * 0.5
    ctx.globalAlpha = Math.min(1, alpha)
    ctx.drawImage(sprite, x - half, y - half, diameter, diameter)
  }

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
      maxLife: 460,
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
        maxLife: 1180 + (i % 4) * 90,
        phase: i * 0.73,
        trail: [{ x: cascade.x, y: cascade.y, z: cascade.z }],
      })
    }
  }

  const detonateSculptural = (spec: SculpturalSpec) => {
    const anchorX = cx + spec.nx * width
    const anchorY = cy + spec.ny * height

    coreBlooms.push({
      x: anchorX,
      y: anchorY,
      z: 0,
      life: 0,
      maxLife: 540,
      color: spec.bloomColor,
      isScreenSpace: true,
    })

    const rawPoints = buildShapePoints(spec.kind)
    const particles: SculpturalParticle[] = rawPoints.map((pt, idx) => ({
      tx: pt.x,
      ty: pt.y,
      strokeIdx: pt.strokeIdx,
      isAccent: Boolean(pt.isAccent),
      phase: idx * 0.67,
      driftX: (halton(idx + 3, 2) - 0.5) * 6.5,
      driftY: 3.5 + halton(idx + 5, 3) * 8.5,
      trail: [{ x: anchorX, y: anchorY }],
    }))

    sculpturalBursts.push({
      spec,
      life: 0,
      angle: 0,
      particles,
    })
  }

  const renderFrame = (now: number) => {
    if (stopped) return

    const rawDtMs = Math.min(48, Math.max(4, now - lastFrameTime))
    const dt = rawDtMs / 16.6667
    const dtSec = rawDtMs / 1000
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
    const fadeOutWindow = 480
    const fadeStart = TOTAL_FINALE_MS - fadeOutWindow
    const masterAlpha =
      finaleElapsed > fadeStart ? Math.max(0, 1 - (finaleElapsed - fadeStart) / fadeOutWindow) : 1

    // Curva cinematográfica C1 continua de impulso warp (sin quiebres bruscos)
    const rampUp = smoothstep(0, 680, finaleElapsed)
    const rampDown = 1 - smoothstep(680, 1950, finaleElapsed)
    const warpFactor = 0.14 + 0.86 * rampUp * rampDown

    const streakFade = 1 - smoothstep(1250, 2100, finaleElapsed)

    // --- CAPA A: Campo estelar warp Halton + cascadas willow + figuras escultóricas ---
    ctx.save()
    ctx.globalCompositeOperation = 'source-over'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // 1. 260 micro-filamentos astronómicos Halton en 2 tonos (Champán 24K + Zafiro Hielo/Platino)
    if (streakFade > 0.01) {
      for (const star of stars) {
        star.progress += (0.0085 + warpFactor * 0.019) * (0.82 + star.magnitude * 0.25) * dt
        if (star.progress >= 1) {
          if (finaleElapsed < 1450) {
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
          (14 + rNorm * 140) * (0.42 + warpFactor * 0.62) * (0.75 + star.magnitude * 0.3)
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
          (0.32 + rNorm * 0.56) *
          streakFade *
          masterAlpha
        if (alpha <= 0.01) continue

        ctx.globalAlpha = Math.min(0.92, alpha)
        ctx.strokeStyle = grad
        ctx.lineWidth = (0.45 + rNorm * 1.0) * star.magnitude
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx, hy)
        ctx.stroke()
      }
    }

    // 2. Detonación de las 3 cascadas willow en Champán y Platino (mantenidas intactas)
    CASCADE_SCHEDULE.forEach((cascade, idx) => {
      if (!detonatedCascades.has(idx) && finaleElapsed >= cascade.delayMs) {
        detonatedCascades.add(idx)
        detonateCascade(cascade)
      }
    })

    // 3. Detonación de pirotecnia escultórica y rotatoria (Cruz de Cristo, Dragón, Caballo, Círculos y Triángulos)
    SCULPTURAL_SCHEDULE.forEach((spec, idx) => {
      if (!detonatedSculpturals.has(idx) && finaleElapsed >= spec.delayMs) {
        detonatedSculpturals.add(idx)
        detonateSculptural(spec)
      }
    })

    // 4. Trazos curvos continuos de las cascadas willow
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

        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.03 + ember.phase)
        ctx.globalAlpha = Math.min(1, fade * twinkle * 0.95)
        ctx.fillStyle = ember.tipColor
        ctx.beginPath()
        ctx.arc(x1, y1, 1.05, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // 5. Render de pirotecnia escultórica y rotatoria (Cruz de Cristo, Dragón, Caballo, Círculos y Triángulos)
    const baseShapeScale = Math.min(width * 0.125, height * 0.135, 112)
    const pendingGlints: Array<{
      x: number
      y: number
      armLen: number
      alpha: number
      color: string
      spriteKey: GlowSpriteKey
      haloSize: number
    }> = []

    for (let b = sculpturalBursts.length - 1; b >= 0; b--) {
      const burst = sculpturalBursts[b]!
      burst.life += rawDtMs
      if (burst.life >= burst.spec.durationMs) {
        sculpturalBursts.splice(b, 1)
        continue
      }

      const p = burst.life / burst.spec.durationMs
      const expandT = 1 - Math.pow(1 - Math.min(1, burst.life / 380), 3)
      const gentleGrow = 1 + p * 0.14
      const scale = baseShapeScale * burst.spec.scaleFactor * expandT * gentleGrow

      const isRotating = burst.spec.angularSpeed !== 0
      if (isRotating) {
        burst.angle += burst.spec.angularSpeed * dtSec
      }
      const cosR = Math.cos(burst.angle)
      const sinR = Math.sin(burst.angle)

      const anchorX = cx + burst.spec.nx * width
      const anchorY = cy + burst.spec.ny * height + (isRotating ? p * 8 : p * 12)

      const fadeIn = Math.min(1, burst.life / 140)
      const fadeOut = p > 0.68 ? Math.max(0, 1 - (p - 0.68) / 0.32) : 1
      const burstAlpha = fadeIn * Math.pow(fadeOut, 0.9) * masterAlpha
      const spriteKey = spriteForSculptural(burst.spec.kind, burst.spec.emberColor)

      // Filamento luminoso sutil que une los trazos de cada figura para legibilidad inmediata
      if (burstAlpha > 0.02) {
        ctx.strokeStyle = burst.spec.strokeColor
        ctx.lineWidth = burst.spec.kind === 'christ-cross' ? 2.0 : 1.25
        ctx.globalAlpha = burstAlpha * 0.9

        let currentStroke = -1
        let strokeStarted = false
        for (let i = 0; i < burst.particles.length; i++) {
          const pt = burst.particles[i]!
          const rx = pt.tx * cosR - pt.ty * sinR
          const ry = pt.tx * sinR + pt.ty * cosR
          const driftFactor = p * p
          const px = anchorX + rx * scale + pt.driftX * driftFactor
          const py = anchorY + ry * scale + pt.driftY * driftFactor

          pt.trail.push({ x: px, y: py })
          if (pt.trail.length > SCULPTURAL_TRAIL_MAX) {
            pt.trail.shift()
          }

          if (pt.strokeIdx !== currentStroke) {
            if (strokeStarted) ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(px, py)
            currentStroke = pt.strokeIdx
            strokeStarted = true
          } else {
            ctx.lineTo(px, py)
          }
        }
        if (strokeStarted) ctx.stroke()
      }

      // Estelas curvas y chispas incandescentes de cada nodo
      for (let i = 0; i < burst.particles.length; i++) {
        const pt = burst.particles[i]!
        const last = pt.trail[pt.trail.length - 1]
        if (!last) continue

        if (pt.trail.length >= 2) {
          ctx.globalAlpha = burstAlpha * (isRotating ? 0.78 : 0.54)
          ctx.strokeStyle = burst.spec.emberColor
          ctx.lineWidth = isRotating ? 1.25 : 0.95
          ctx.beginPath()
          ctx.moveTo(pt.trail[0]!.x, pt.trail[0]!.y)
          for (let j = 1; j < pt.trail.length; j++) {
            ctx.lineTo(pt.trail[j]!.x, pt.trail[j]!.y)
          }
          ctx.stroke()
        }

        const twinkle = 0.58 + 0.42 * Math.sin(now * 0.032 + pt.phase)
        const tipRadius =
          burst.spec.kind === 'christ-cross'
            ? pt.isAccent
              ? 1.7
              : 1.45
            : pt.isAccent
              ? 1.45
              : 1.15
        ctx.globalAlpha = Math.min(1, burstAlpha * twinkle)
        ctx.fillStyle = pt.isAccent ? burst.spec.tipColor : burst.spec.emberColor
        ctx.beginPath()
        ctx.arc(last.x, last.y, tipRadius, 0, Math.PI * 2)
        ctx.fill()

        ctx.globalAlpha = Math.min(1, burstAlpha * twinkle * 0.92)
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(last.x, last.y, tipRadius * 0.54, 0, Math.PI * 2)
        ctx.fill()

        // Cola de halos y destellos en estrella de 4 puntas para render aditivo (Capa B)
        const showStarSpike =
          (burst.spec.kind === 'christ-cross' && (i % 5 === 0 || i === 0 || i === 23)) ||
          (pt.isAccent && i % 3 === 0) ||
          (isRotating && i % 6 === 0)

        pendingGlints.push({
          x: last.x,
          y: last.y,
          armLen: showStarSpike
            ? (burst.spec.kind === 'christ-cross' ? 9.5 : 7.5) * (0.65 + 0.35 * twinkle)
            : 0,
          alpha: burstAlpha * twinkle,
          color: burst.spec.emberColor,
          spriteKey,
          haloSize: burst.spec.kind === 'christ-cross' ? 16 : pt.isAccent ? 14 : 10,
        })

        // Lluvia fina de polvo destellante (glitter crackle) desprendiéndose suavemente
        if (
          p > 0.14 &&
          p < 0.78 &&
          glitterSparks.length < 150 &&
          (i + glitterSpawnCursor) % 19 === 0
        ) {
          const angleJitter = halton(glitterSpawnCursor + 11, 2) * Math.PI * 2
          const speedJitter = 0.25 + halton(glitterSpawnCursor + 7, 3) * 0.65
          glitterSparks.push({
            x: last.x,
            y: last.y,
            vx: Math.cos(angleJitter) * speedJitter,
            vy: Math.sin(angleJitter) * speedJitter + 0.35,
            life: 0,
            maxLife: 420 + (glitterSpawnCursor % 5) * 90,
            size: 0.75 + (glitterSpawnCursor % 3) * 0.28,
            phase: glitterSpawnCursor * 1.13,
            color: burst.spec.emberColor,
            spriteKey,
          })
        }
        glitterSpawnCursor++
      }
    }

    ctx.restore()

    // --- CAPA B: Destellos ópticos aditivos (halos, estrellas 4 puntas, glitter, susurro y blooms) ---
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    // Halos ópticos y destellos finos en las puntas de las cascadas willow
    for (let i = 0; i < embers.length; i++) {
      const ember = embers[i]!
      const last = ember.trail[ember.trail.length - 1]
      if (!last) continue
      const sc = FOV / Math.max(40, last.z)
      const ex = cx + last.x * sc
      const ey = cy + last.y * sc
      const lifeRatio = 1 - ember.life / ember.maxLife
      const fade = Math.pow(lifeRatio, 0.82) * masterAlpha
      const twinkle = 0.62 + 0.38 * Math.sin(now * 0.036 + ember.phase)
      const isIce = ember.midColor === '#bae6fd'
      const key: GlowSpriteKey = isIce ? 'ice' : 'gold'

      drawHalo(key, ex, ey, 14, fade * twinkle * 0.68)
      if (i % 6 === 0 && twinkle > 0.78) {
        drawStarGlint(ctx, ex, ey, 6.5 * twinkle, fade * 0.82, ember.midColor)
      }
    }

    // Halos y estrellas de difracción de 4 puntas sobre toda la pirotecnia escultórica
    for (let i = 0; i < pendingGlints.length; i++) {
      const g = pendingGlints[i]!
      drawHalo(g.spriteKey, g.x, g.y, g.haloSize, g.alpha * 0.62)
      if (g.armLen > 0) {
        drawStarGlint(ctx, g.x, g.y, g.armLen, g.alpha * 0.9, g.color)
      }
    }

    // Micro-glitter chispeante que cae suavemente alrededor de las figuras
    for (let i = glitterSparks.length - 1; i >= 0; i--) {
      const sp = glitterSparks[i]!
      sp.life += rawDtMs
      if (sp.life >= sp.maxLife) {
        glitterSparks.splice(i, 1)
        continue
      }
      sp.vx *= Math.pow(0.96, dt)
      sp.vy = sp.vy * Math.pow(0.96, dt) + 0.045 * dt
      sp.x += sp.vx * dt
      sp.y += sp.vy * dt

      const ratio = 1 - sp.life / sp.maxLife
      const strobe = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.055 + sp.phase))
      const alpha = ratio * strobe * masterAlpha
      if (alpha <= 0.02) continue

      drawHalo(sp.spriteKey, sp.x, sp.y, sp.size * 10, alpha * 0.55)
      ctx.globalAlpha = Math.min(1, alpha)
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2)
      ctx.fill()
    }

    if (finaleElapsed < 620) {
      const peak = 210
      const horizonT =
        finaleElapsed < peak
          ? smoothstep(0, peak, finaleElapsed)
          : 1 - smoothstep(peak, 620, finaleElapsed)

      const glowR = Math.max(width, height) * 0.24
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR)
      coreGrad.addColorStop(0, 'rgba(226,190,120,0.16)')
      coreGrad.addColorStop(0.45, 'rgba(56,189,248,0.12)')
      coreGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalAlpha = horizonT * masterAlpha
      ctx.fillStyle = coreGrad
      ctx.beginPath()
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2)
      ctx.fill()

      const flareSpan = width * 0.64
      const flareGrad = ctx.createLinearGradient(cx - flareSpan / 2, cy, cx + flareSpan / 2, cy)
      flareGrad.addColorStop(0, 'rgba(56,189,248,0)')
      flareGrad.addColorStop(0.32, 'rgba(186,230,253,0.42)')
      flareGrad.addColorStop(0.5, 'rgba(255,253,245,0.9)')
      flareGrad.addColorStop(0.68, 'rgba(226,190,120,0.42)')
      flareGrad.addColorStop(1, 'rgba(226,190,120,0)')
      ctx.globalAlpha = horizonT * 0.4 * masterAlpha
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
      let bx: number
      let by: number
      if (bloom.isScreenSpace) {
        bx = bloom.x
        by = bloom.y
      } else {
        const scale = FOV / Math.max(40, bloom.z)
        bx = cx + bloom.x * scale
        by = cy + bloom.y * scale
      }
      const radius = 26 + p * 84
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
