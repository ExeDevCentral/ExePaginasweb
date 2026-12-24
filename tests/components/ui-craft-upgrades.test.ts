/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Tests de contrato para mejoras visuales, KineticScrollRail, auto-tildado CSS,
 * card Linux de élite, hover exclusivo de WhatsApp y smooth scroll reveals.
 */
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { createRevealTransition, MOTION } from '../../src/lib/motion'

const readRepoFile = (rel: string) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf-8')

describe('UI Craft Upgrades & Smooth Reveals', () => {
  it('exporta MOTION.reveal y createRevealTransition desde src/lib/motion.ts', () => {
    expect(MOTION.reveal.y).toBe(10)
    expect(MOTION.reveal.duration).toBeGreaterThanOrEqual(0.6)
    expect(MOTION.reveal.viewport.once).toBe(true)
    expect(createRevealTransition(0.12)).toEqual({
      duration: MOTION.reveal.duration,
      delay: 0.12,
      ease: MOTION.ease.out,
    })
  })

  it('elimina reveals laterales opuestos y transition-all sobre motion en ContactSection.tsx', () => {
    const content = readRepoFile('src/components/landing/ContactSection.tsx')
    expect(content).not.toContain('x: -20')
    expect(content).not.toContain('x: 20')
    expect(content).toContain('MOTION.reveal.viewport')
    expect(content).toContain('createRevealTransition(')
    expect(content).not.toMatch(/<motion\.(?:div|a)[\s\S]{0,400}transition-all/)
  })

  it('distingue plan-linux con .fx-linux-card/.fx-linux-option y reserva .fx-wa-quote-btn solo para WhatsApp en QuoteBuilder.tsx', () => {
    const content = readRepoFile('src/components/QuoteBuilder/QuoteBuilder.tsx')
    expect(content).toContain("const isLinux = plan.id === 'plan-linux'")
    expect(content).toContain('fx-linux-card')
    expect(content).toContain('fx-linux-option')
    expect(content).toContain('fx-linux-cta')
    expect(content).toContain('KERNEL LINUX · OFFLINE-FIRST')
    expect(content).toContain('<HudButton')
    expect(content).toContain("t('cotizador.enviar_cotizacion')")
    expect(content.match(/fx-wa-quote-btn/g)?.length).toBe(1)
  })

  it('eleva Quote3DCanvas.tsx con EdgesGeometry y DPR 2x sin wireframe triangulado', () => {
    const content = readRepoFile('src/components/QuoteBuilder/Quote3DCanvas.tsx')
    expect(content).toContain('THREE.EdgesGeometry')
    expect(content).toContain('Math.min(window.devicePixelRatio || 1, 2)')
    expect(content).not.toContain('wireframe: true')
  })

  it('implementa tilde SVG auto-dibujable y píldora de herencia en src/components/store/PlanCard.tsx sin CyberCheckMark', () => {
    const content = readRepoFile('src/components/store/PlanCard.tsx')
    expect(content).toContain('fx-plan-tick-path')
    expect(content).toContain('fx-plan-inherit-pill')
    expect(content).toContain('data-ticked=')
    expect(content).not.toContain('CyberCheckMark')
  })

  it('configura KineticScrollRail accesible y montado globalmente sin solapar ContactTabs', () => {
    const railContent = readRepoFile('src/components/layout/KineticScrollRail.tsx')
    const providersContent = readRepoFile('app/providers.tsx')
    const contactTabsCss = readRepoFile('src/components/chat/ContactTabs.module.css')
    const indexCss = readRepoFile('src/index.css')

    expect(railContent).toContain('role="scrollbar"')
    expect(railContent).toContain('exe-kinetic-rail-active')
    expect(railContent).toContain('prefersReducedMotion')
    expect(railContent).toContain('classList.remove(ACTIVE_CLASS)')
    expect(providersContent).toContain('KineticScrollRail')
    expect(contactTabsCss).toContain('--kinetic-rail-width')
    expect(indexCss).toContain('html.exe-kinetic-rail-active')
  })

  it('elimina re-renders de mousemove en Hero y CyberTerminalCard y asegura contraste en NavLogo y skip-link global', () => {
    const heroContent = readRepoFile('src/components/Hero/OptimusScaleHero.tsx')
    const cardContent = readRepoFile('src/components/shared/CyberTerminalCard.tsx')
    const logoContent = readRepoFile('src/components/layout/LiquidIsland/NavLogo.tsx')
    const layoutContent = readRepoFile('app/layout.tsx')

    expect(heroContent).not.toContain('setMousePos')
    expect(heroContent).toContain('--hero-mx')
    expect(cardContent).not.toContain('setMousePos')
    expect(cardContent).toContain('--card-mx')
    expect(logoContent).toContain('var(--foreground)')
    expect(layoutContent).toContain('Saltar al contenido principal')
  })

  it('usa láser coaxial ultra-fino en CyberNeonLogo e integra ExeFeatureList en cards no-Linux y /precios', () => {
    const neonLogo = readRepoFile('src/components/layout/CyberNeonLogo.tsx')
    const featList = readRepoFile('src/components/ui/ExeFeatureList.tsx')
    const quoteBuilder = readRepoFile('src/components/QuoteBuilder/QuoteBuilder.tsx')
    const pricing = readRepoFile('src/components/Pricing/Pricing.tsx')

    expect(neonLogo).toContain('strokeWidth="2.0"')
    expect(neonLogo).toContain('strokeWidth="5.2"')
    expect(neonLogo).not.toContain('strokeWidth="13"')
    expect(neonLogo).toContain('cyberRedShockwave')

    expect(featList).toContain('fx-exe-feat')
    expect(featList).toContain('fx-exe-node')
    expect(featList).toContain('fx-exe-laser')
    expect(featList).toContain('fx-exe-tag')

    expect(quoteBuilder).toContain('<ExeFeatureList')
    expect(quoteBuilder).toContain('fx-linux-option')
    expect(pricing).toContain('<ExeFeatureList')
  })
})
