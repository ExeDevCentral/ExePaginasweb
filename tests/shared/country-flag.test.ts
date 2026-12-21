/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Unit tests for unified circular SVG CountryFlag normalization.
 */
import { describe, expect, it } from 'vitest'
import { normalizeFlagCode } from '@/shared/ui/CountryFlag'

describe('normalizeFlagCode', () => {
  it('maps exact and regional BCP-47 locale tags to supported flag codes', () => {
    expect(normalizeFlagCode('es')).toBe('es')
    expect(normalizeFlagCode('es-AR')).toBe('es')
    expect(normalizeFlagCode('ES_MX')).toBe('es')
    expect(normalizeFlagCode('en-GB')).toBe('en')
    expect(normalizeFlagCode('en-US')).toBe('en')
    expect(normalizeFlagCode('pt-BR')).toBe('pt')
    expect(normalizeFlagCode('zh-Hans')).toBe('zh')
    expect(normalizeFlagCode('zh-CN')).toBe('zh')
    expect(normalizeFlagCode('ar-SA')).toBe('ar')
    expect(normalizeFlagCode('fr-FR')).toBe('fr')
    expect(normalizeFlagCode('de-DE')).toBe('de')
    expect(normalizeFlagCode('eu')).toBe('eu')
  })

  it('falls back to globe instead of rendering an empty circle', () => {
    expect(normalizeFlagCode('')).toBe('globe')
    expect(normalizeFlagCode('   ')).toBe('globe')
    expect(normalizeFlagCode(null)).toBe('globe')
    expect(normalizeFlagCode(undefined)).toBe('globe')
    expect(normalizeFlagCode('ja-JP')).toBe('globe')
    expect(normalizeFlagCode('unknown')).toBe('globe')
  })
})
