/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Tests unitarios para la escena animada PyME → Código Propio → Deploy → Trabajo Resuelto.
 */
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { DevRackStoryAnimation, resolveStoryPhase } from './DevRackStoryAnimation'

describe('DevRackStoryAnimation (PyME -> Código -> Deploy -> Trabajo Resuelto)', () => {
  it('mantiene las 4 escenas en un ciclo pausado de 20 segundos', () => {
    expect(resolveStoryPhase(0)).toBe(0)
    expect(resolveStoryPhase(4.9)).toBe(0)
    expect(resolveStoryPhase(5)).toBe(1)
    expect(resolveStoryPhase(9.9)).toBe(1)
    expect(resolveStoryPhase(10)).toBe(2)
    expect(resolveStoryPhase(14.9)).toBe(2)
    expect(resolveStoryPhase(15)).toBe(3)
    expect(resolveStoryPhase(19.9)).toBe(3)
    expect(resolveStoryPhase(20)).toBe(0)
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
    expect(htmlPt).toContain('Sistema próprio')

    const htmlDe = renderToStaticMarkup(<DevRackStoryAnimation lang="de" />)
    expect(htmlDe).toContain('Eigene Lösung')

    const htmlFr = renderToStaticMarkup(<DevRackStoryAnimation lang="fr" />)
    expect(htmlFr).toContain('Système sur mesure')

    const htmlAr = renderToStaticMarkup(<DevRackStoryAnimation lang="ar" />)
    expect(htmlAr).toContain('النظام الخاص')

    const htmlZh = renderToStaticMarkup(<DevRackStoryAnimation lang="zh-CN" />)
    expect(htmlZh).toContain('专属系统')
  })
})
