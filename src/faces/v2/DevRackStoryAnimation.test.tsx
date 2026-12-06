/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Tests unitarios para la escena animada PyME → Código Propio → Deploy → Trabajo Resuelto.
 */
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { DevRackStoryAnimation, resolveStoryPhase } from './DevRackStoryAnimation'

describe('DevRackStoryAnimation (PyME -> Código -> Deploy -> Trabajo Resuelto)', () => {
  it('resuelve las 4 fases narrativas a lo largo del ciclo continuo de 16 segundos', () => {
    expect(resolveStoryPhase(0)).toBe(0)
    expect(resolveStoryPhase(3.9)).toBe(0)
    expect(resolveStoryPhase(4)).toBe(1)
    expect(resolveStoryPhase(7.9)).toBe(1)
    expect(resolveStoryPhase(8)).toBe(2)
    expect(resolveStoryPhase(11.9)).toBe(2)
    expect(resolveStoryPhase(12)).toBe(3)
    expect(resolveStoryPhase(15.9)).toBe(3)
    expect(resolveStoryPhase(16)).toBe(0)
  })

  it('no renderiza etiquetas internas "Principio", "Medio", "Fin" ni contadores debug 01/03', () => {
    const html = renderToStaticMarkup(<DevRackStoryAnimation lang="es" />)
    expect(html).not.toContain('Principio')
    expect(html).not.toContain('Medio')
    expect(html).not.toContain('>Fin<')
    expect(html).not.toContain('01/03')
    expect(html).not.toContain('/30s')
  })

  it('enfoca la escena en PyMEs, creación de código propio, deploy y resolución de trabajo real', () => {
    const htmlEs = renderToStaticMarkup(<DevRackStoryAnimation lang="es" />)
    expect(htmlEs).toContain('PyME')
    expect(htmlEs.toLowerCase()).toContain('código')
    expect(htmlEs.toLowerCase()).toContain('deploy')

    const htmlEn = renderToStaticMarkup(<DevRackStoryAnimation lang="en" />)
    expect(htmlEn.toLowerCase()).toContain('deploy')

    const htmlPt = renderToStaticMarkup(<DevRackStoryAnimation lang="pt-BR" />)
    expect(htmlPt).toContain('Gargalo PME')

    const htmlDe = renderToStaticMarkup(<DevRackStoryAnimation lang="de" />)
    expect(htmlDe).toContain('KMU-Engpass')

    const htmlFr = renderToStaticMarkup(<DevRackStoryAnimation lang="fr" />)
    expect(htmlFr).toContain('Blocage PME')

    const htmlAr = renderToStaticMarkup(<DevRackStoryAnimation lang="ar" />)
    expect(htmlAr).toContain('مشكلة العمل')

    const htmlZh = renderToStaticMarkup(<DevRackStoryAnimation lang="zh-CN" />)
    expect(htmlZh).toContain('业务痛点')
  })
})
