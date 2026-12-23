/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

describe('HeroProductShowcase - Controles de video auto-hide', () => {
  const showcasePath = path.resolve(process.cwd(), 'src/components/Hero/HeroProductShowcase.tsx')
  const content = fs.readFileSync(showcasePath, 'utf-8')

  it('debe tener el estado showControls y un temporizador de 4 segundos (4000ms)', () => {
    expect(content).toContain('const [showControls, setShowControls] = useState(true)')
    expect(content).toContain('const resetControlsTimer = useCallback(')
    expect(content).toContain('4000')
  })

  it('debe vincular eventos de interacción del usuario para reactivar los controles', () => {
    expect(content).toContain('onMouseMove={resetControlsTimer}')
    expect(content).toContain('onMouseEnter={resetControlsTimer}')
    expect(content).toContain('onTouchStart={resetControlsTimer}')
  })

  it('debe permitir pausar o reproducir al hacer click sobre el video directamente', () => {
    expect(content).toContain('onClick={togglePlay}')
  })

  it('debe aplicar clases de transición suave y ocultamiento condicional a la barra de controles', () => {
    expect(content).toContain('showControls')
    expect(content).toContain('opacity-100 translate-y-0 pointer-events-auto')
    expect(content).toContain('opacity-0 translate-y-3 pointer-events-none')
    expect(content).toContain('transition-all duration-500 ease-out')
  })
})

describe('HeroProductShowcase - Encendido CRT y contraste en overlay oscuro', () => {
  const showcasePath = path.resolve(process.cwd(), 'src/components/Hero/HeroProductShowcase.tsx')
  const launcherPath = path.resolve(process.cwd(), 'src/components/ui/LiveSystemLauncherButton.tsx')
  const fxCssPath = path.resolve(process.cwd(), 'src/styles/fx-surfaces.css')

  it('integra el encendido CRT completo, micro-barrido de canal y botón de reinicio', () => {
    const content = fs.readFileSync(showcasePath, 'utf-8')

    expect(content).toContain('fx-tv-power-on')
    expect(content).toContain('fx-tv-power-off')
    expect(content).toContain('fx-tv-beam-line')
    expect(content).toContain('fx-tv-phosphor-flash')
    expect(content).toContain('fx-tv-scan-sweep')
    expect(content).toContain('fx-tv-channel-tune')
    expect(content).toContain('data-tv-power-btn="true"')
    expect(content).toContain('onClick={triggerPowerCycle}')
    expect(content).toContain("t('showcase.power_cycle')")
    expect(content).not.toContain('key={`tv-chassis-')
    expect(content).not.toMatch(/triggerPowerCycle[\s\S]{0,120}prefersReducedMotion/)
    expect(content).toContain('surface="dark"')
  })

  it('LiveSystemLauncherButton soporta surface="dark" para contraste legible sobre overlays oscuros', () => {
    const content = fs.readFileSync(launcherPath, 'utf-8')

    expect(content).toContain("surface?: ('auto' | 'dark')")
    expect(content).toContain("surface === 'dark'")
    expect(content).toContain('text-slate-100 group-hover:text-white')
  })

  it('fx-surfaces.css define keyframes CRT y los neutraliza en prefers-reduced-motion', () => {
    const css = fs.readFileSync(fxCssPath, 'utf-8')

    expect(css).toContain('@keyframes fxTvPowerOn')
    expect(css).toContain('@keyframes fxTvPowerOff')
    expect(css).toContain('@keyframes fxTvBeamFlash')
    expect(css).toContain('@keyframes fxTvScanSweep')
    expect(css).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.fx-tv-power-on[\s\S]*?\.fx-tv-power-off[\s\S]*?\.fx-tv-beam-line[\s\S]*?display:\s*none\s*!important/
    )
  })
})
