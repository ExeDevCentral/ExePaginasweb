/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

describe('Architectural Blueprint Background Verification', () => {
  it('PremiumBackground usa retícula arquitectónica de 144px, lupa óptica, astrolabio y caliper', () => {
    const bgPath = path.resolve(process.cwd(), 'src/components/Effects/PremiumBackground.tsx')
    const content = fs.readFileSync(bgPath, 'utf-8')

    // Contratos existentes + arquitectura de plano personalizada
    expect(content).toContain('data-cyber-grid')
    expect(content).toContain('cyber-horizon-glow')
    expect(content).toContain('canvas ref={canvasRef}')
    expect(content).toContain('GRID_PITCH = 144')
    expect(content).toContain('exe-arch-lens')
    expect(content).toContain('railPulses')
    expect(content).toContain('caliperAlpha')
    expect(content).not.toContain("backgroundSize: '48px 48px'")
  })

  it('GatewayScreen renderiza placa arquitectónica de 192px, lupa óptica, compás y titleplate espejo', () => {
    const gwPath = path.resolve(process.cwd(), 'src/shared/GatewayScreen.tsx')
    const content = fs.readFileSync(gwPath, 'utf-8')

    expect(content).toContain('gw-plate-mask')
    expect(content).toContain('gw-arch-lens')
    expect(content).toContain('width="192"')
    expect(content).toContain('32°57′S · 60°38′W')
    expect(content).toContain('--gw-mx')
    expect(content).toContain('gw-hero-metallic')
    expect(content).toContain('gw-hero-serif-sheen')
    expect(content).toContain('gw-horizon-seam')
    expect(content).toContain('gw-mirror-stage')
    expect(content).toContain('--gw-hl-x')
    expect(content).toContain('--gw-accent')
    expect(content).toContain('font-serif italic')
    expect(content).toContain("lang !== 'ar' && lang !== 'zh-CN'")
    expect(content).toContain('gw-plaque-well')
    expect(content).toContain('gw-plaque-keycap')
    expect(content).toContain('gw-plaque-led')
    expect(content).toContain('gw-plaque-knurl')
    expect(content).toContain('data-gw-plaque="true"')
    expect(content).not.toMatch(/rounded-full[\s\S]{0,220}copy\.heroPill/)
  })

  it('faces.css reemplaza grillas cuadradas genéricas por placa SVG, define titleplate y respeta prefers-reduced-motion', () => {
    const cssPath = path.resolve(process.cwd(), 'src/shared/faces.css')
    const content = fs.readFileSync(cssPath, 'utf-8')

    expect(content).toContain('.v2-blueprint-hero')
    expect(content).toContain('data:image/svg+xml')
    expect(content).toContain('.exe-arch-lens')
    expect(content).toContain('.gw-arch-lens')
    expect(content).toContain('.gw-hero-metallic')
    expect(content).toContain('.gw-hero-serif-sheen')
    expect(content).toContain('.gw-horizon-seam')
    expect(content).toContain('@keyframes gwHorizonGlint')
    expect(content).toContain('.gw-mirror-stage')
    expect(content).toContain('.gw-mirror-reflection')
    expect(content).toContain('.gw-plaque-well')
    expect(content).toContain('.gw-plaque-keycap')
    expect(content).toContain('.gw-plaque-led')
    expect(content).toContain('.gw-plaque-knurl')
    expect(content).toMatch(/@media\s*\(hover:\s*hover\)[\s\S]*?\.gw-plaque-keycap:hover/)
    expect(content).toContain('translate3d(0, 2px, 0)')
    expect(content).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.exe-arch-lens[\s\S]*?\.gw-arch-lens[\s\S]*?opacity:\s*0\s*!important/
    )
    expect(content).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.gw-horizon-seam::after,[\s\S]*?\.gw-plaque-keycap::before[\s\S]*?display:\s*none\s*!important/
    )
    expect(content).not.toContain('background-size: 32px 32px')
    expect(content).not.toContain('64px 64px')
  })
})
