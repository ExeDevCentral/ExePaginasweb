/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Tests unitarios para las 5 primitivas cinéticas GSAP (Stretchy Pill, Blur Exit, Stagger Rise, Mask Reveal, Count-Up).
 */
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  KineticNumber,
  KineticStage,
  MaskReveal,
  StretchyPillTabs,
  computeStretchyEdgeOrder,
  formatInterpolatedMetric,
  parseFormattedMetric,
} from './kineticMotion'

describe('kineticMotion primitives', () => {
  it('calcula el orden asimétrico lead/trail para el efecto Stretchy Pill horizontal y vertical', () => {
    // Moviendo a la derecha: el borde derecho lidera (0.36s), el izquierdo sigue (0.55s)
    expect(
      computeStretchyEdgeOrder({ left: 100, right: 200 }, { left: 220, right: 80 }, 'x')
    ).toEqual({
      lead: 'right',
      trail: 'left',
    })
    // Moviendo a la izquierda: el borde izquierdo lidera (0.36s), el derecho sigue (0.55s)
    expect(
      computeStretchyEdgeOrder({ left: 220, right: 80 }, { left: 40, right: 260 }, 'x')
    ).toEqual({
      lead: 'left',
      trail: 'right',
    })
    // Moviendo hacia abajo en sidebar vertical: bottom lidera, top sigue
    expect(
      computeStretchyEdgeOrder({ top: 20, bottom: 300 }, { top: 120, bottom: 200 }, 'y')
    ).toEqual({
      lead: 'bottom',
      trail: 'top',
    })
  })

  it('parsea e interpola montos ARS/USD/BigInt preservando prefijos, separadores y precisión final', () => {
    const ars = parseFormattedMetric('Desde $1.950.000')
    expect(ars).toEqual({
      prefix: 'Desde $',
      target: 1950000,
      thousandSep: '.',
      suffix: '',
    })
    expect(formatInterpolatedMetric(ars!, 975000)).toBe('Desde $975.000')
    expect(formatInterpolatedMetric(ars!, 1950000)).toBe('Desde $1.950.000')

    const usd = parseFormattedMetric('USD 1,450')
    expect(usd).toEqual({
      prefix: 'USD ',
      target: 1450,
      thousandSep: ',',
      suffix: '',
    })
    expect(formatInterpolatedMetric(usd!, 1450)).toBe('USD 1,450')

    expect(parseFormattedMetric('Plan Básico')).toBeNull()
  })

  it('renderiza SSR limpio sin CLS en StretchyPillTabs, MaskReveal, KineticNumber y KineticStage', () => {
    const html = renderToStaticMarkup(
      <div>
        <StretchyPillTabs
          ariaLabel="Selector de moneda"
          activeId="ars"
          onSelect={() => {}}
          items={[
            { id: 'ars', label: 'PyME $' },
            { id: 'usd', label: 'USD -31%' },
          ]}
        />
        <h1>
          <MaskReveal>Arquitectura Web Propia</MaskReveal>
        </h1>
        <KineticNumber formatted="$850.000" />
        <KineticStage activeKey="overview">
          <div data-kinetic-item>Panel Activo</div>
        </KineticStage>
      </div>
    )

    expect(html).toContain('PyME $')
    expect(html).toContain('USD -31%')
    expect(html).toContain('Arquitectura Web Propia')
    expect(html).toContain('$850.000')
    expect(html).toContain('Panel Activo')
  })
})
