/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Production security header, SEO canonical, and authorship invariants.
 */
import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import robots from '../../app/robots'
import sitemap from '../../app/sitemap'

interface VercelHeader {
  key: string
  value: string
}

interface VercelHeaderRule {
  source: string
  headers: VercelHeader[]
}

interface VercelConfig {
  framework?: string
  headers?: VercelHeaderRule[]
}

const ROOT = process.cwd()

describe('Production security & SEO config invariants', () => {
  it('enforces required HTTP security headers on /(.*) in vercel.json', () => {
    const raw = fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')
    const config = JSON.parse(raw) as VercelConfig

    expect(config.framework).toBe('nextjs')
    expect(Array.isArray(config.headers)).toBe(true)

    const globalRule = config.headers?.find((rule) => rule.source === '/(.*)')
    expect(globalRule).toBeDefined()

    const headerMap = new Map(
      (globalRule?.headers ?? []).map((header) => [header.key.toLowerCase(), header.value])
    )

    expect(headerMap.get('strict-transport-security')).toContain('max-age=31536000')
    expect(headerMap.get('x-content-type-options')).toBe('nosniff')
    expect(headerMap.get('x-frame-options')).toBe('DENY')
    expect(headerMap.get('referrer-policy')).toBe('strict-origin-when-cross-origin')
    expect(headerMap.get('permissions-policy')).toContain('camera=()')
    expect(headerMap.get('permissions-policy')).toContain('microphone=()')
    expect(headerMap.get('permissions-policy')).toContain('geolocation=()')
    expect(headerMap.get('x-permitted-cross-domain-policies')).toBe('none')
    expect(headerMap.get('cross-origin-opener-policy')).toBe('same-origin-allow-popups')
  })

  it('declares foundingDate 2025 and direct authorship by Exequiel Echevarría in app/layout.tsx', () => {
    const layoutSource = fs.readFileSync(path.join(ROOT, 'app/layout.tsx'), 'utf8')

    expect(layoutSource).toContain("foundingDate: '2025'")
    expect(layoutSource).toContain('copyrightYear: 2025')
    expect(layoutSource).toContain("name: 'Exequiel Echevarría'")
    expect(layoutSource).toContain("jobTitle: 'Software & Web Architect'")
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('exposes canonical https://exepaginasweb.com endpoints in robots and sitemap', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://exepaginasweb.com')
    const robotsConfig = robots()
    const sitemapEntries = sitemap()

    expect(robotsConfig.sitemap).toBe('https://exepaginasweb.com/sitemap.xml')
    expect(robotsConfig.host).toBe('https://exepaginasweb.com')

    const urls = sitemapEntries.map((entry) => entry.url)
    expect(urls).toContain('https://exepaginasweb.com')
    expect(urls).toContain('https://exepaginasweb.com/v2')
    expect(urls).toContain('https://exepaginasweb.com/classic')
  })
})
