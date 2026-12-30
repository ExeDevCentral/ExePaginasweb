/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Contract tests for the 4-second Holiday 2027 pre-carga splash (`BrandIntroSplash`).
 */
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const read = (rel: string) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf-8')

describe('BrandIntroSplash — Holiday 2027 4s pre-carga', () => {
  it('incluye el asset optimizado public/assets/felices-fiestas-2027.webp', () => {
    const assetPath = path.resolve(process.cwd(), 'public/assets/felices-fiestas-2027.webp')
    expect(fs.existsSync(assetPath)).toBe(true)
    const stats = fs.statSync(assetPath)
    expect(stats.size).toBeGreaterThan(10 * 1024)
  })

  it('muestra la tarjeta 2027 durante 4000ms al cargar/recargar con finale pirotécnico 3D e hiperespacio', () => {
    const splash = read('src/components/layout/BrandIntroSplash.tsx')
    const finale = read('src/components/layout/splashHyperspaceFinale.ts')

    expect(splash).toContain('export const SPLASH_DURATION_MS = 4000')
    expect(splash).toContain('/assets/felices-fiestas-2027.webp')
    expect(splash).toMatch(/alt="[^"]*Felices Fiestas[^"]*ExePaginasWeb[^"]*"/)
    expect(splash).not.toContain('sessionStorage.getItem')
    expect(splash).toContain('window.location.hash')
    expect(splash).toContain("'/dashboard'")
    expect(splash).toContain("'/login'")
    expect(splash).toContain("'/auth'")
    expect(splash).toContain("from '@/lib/motion'")
    expect(splash).toContain('MOTION.ease.out')
    expect(splash).toContain("event.key === 'Escape'")
    expect(splash).toContain('<BorderBeam')
    expect(splash).toContain('fx-splash-foil-sheen')
    expect(splash).toContain('fx-splash-progress-fill')
    expect(splash).toContain('fx-splash-curtain')
    expect(splash).toContain('fx-splash-triptych--warp')
    expect(splash).toContain('startSplashCanvasEngine')
    expect(splash).toContain('aria-label="Entrar al estudio"')
    expect(splash).not.toMatch(/filter:\s*['"]blur\(/)

    expect(finale).toContain('export const FINALE_LEAD_IN_MS')
    expect(finale).toContain('export const FINALE_TAIL_MS')
    expect(finale).toContain('export function startSplashCanvasEngine')
  })

  it('se monta globalmente en app/providers.tsx antes de isIsolatedFace y sin duplicado en ClassicFaceView', () => {
    const providers = read('app/providers.tsx')
    const classicFace = read('src/faces/classic/ClassicFaceView.tsx')
    const fxCss = read('src/styles/fx-surfaces.css')
    const splash = read('src/components/layout/BrandIntroSplash.tsx')

    const scrollIdx = providers.indexOf('<ScrollProvider>')
    const splashIdx = providers.indexOf('<BrandIntroSplash />')
    const warpStageIdx = providers.indexOf(
      '<div id="exe-warp-arrival-stage" className="fx-warp-arrival-stage">'
    )
    const isolatedIdx = providers.indexOf('isIsolatedFace ?')

    expect(scrollIdx).toBeGreaterThan(-1)
    expect(splashIdx).toBeGreaterThan(scrollIdx)
    expect(warpStageIdx).toBeGreaterThan(splashIdx)
    expect(isolatedIdx).toBeGreaterThan(warpStageIdx)
    expect(classicFace).not.toContain('BrandIntroSplash')

    expect(fxCss).toContain('@keyframes fxStarTrekPageEmerge')
    expect(fxCss).toContain('html.exe-warp-active .fx-warp-arrival-stage')
    expect(splash).toContain("classList.add('exe-warp-active')")
    expect(splash).toContain("classList.remove('exe-warp-active')")
  })

  it('evita el destello del logo durante ViewTransition, suaviza la llegada y coreografía cruz, dragón, caballo, círculos y triángulos', () => {
    const splash = read('src/components/layout/BrandIntroSplash.tsx')
    const indexCss = read('src/index.css')
    const fxCss = read('src/styles/fx-surfaces.css')
    const finale = read('src/components/layout/splashHyperspaceFinale.ts')

    // 1. Aislamiento del splash sobre cualquier ViewTransition (evita flash de BrandLoader)
    expect(splash).toContain("viewTransitionName: 'brand-intro-splash'")
    expect(splash).toContain("classList.toggle('exe-splash-active'")
    expect(indexCss).toContain('::view-transition-group(brand-intro-splash)')
    expect(indexCss).toContain('html.exe-splash-active::view-transition-new(.page-enter)')

    // 2. Llegada suave continua sin saltos rígidos ni borde encajonado
    expect(fxCss).toContain('cubic-bezier(0.16, 1, 0.3, 1)')
    expect(finale).toContain('smoothstep(')

    // 3. Pirotecnia escultórica y rotatoria + cascadas willow existentes
    expect(finale).toContain("kind: 'christ-cross'")
    expect(finale).toContain("kind: 'dragon'")
    expect(finale).toContain("kind: 'horse'")
    expect(finale).toContain("kind: 'spinning-circle'")
    expect(finale).toContain("kind: 'spinning-triangle'")
    expect(finale).toContain('CASCADE_SCHEDULE')
    expect(finale).toContain('SCULPTURAL_SCHEDULE')
  })
})
