/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Valida los metadatos Open Graph / Twitter y el contrato físico de la imagen OG
 * (1200x630 y < 300 KB para compatibilidad total con WhatsApp, IG, Facebook y Telegram).
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_TYPE,
  OG_IMAGE_URL,
  OG_IMAGE_WIDTH,
  SITE_NAME,
  SITE_URL,
  buildAbsoluteUrl,
  buildSocialMetadata,
} from '@/shared/seo/socialMetadata'

describe('socialMetadata', () => {
  it('generates complete Open Graph, Twitter and canonical tags for subpages', () => {
    const meta = buildSocialMetadata({
      title: 'Precios y Planes',
      description: 'Consultá planes transparentes para tu web o sistema a medida.',
      canonical: '/precios',
    })

    expect(meta.alternates?.canonical).toBe('/precios')
    expect(meta.openGraph?.siteName).toBe(SITE_NAME)
    expect(meta.openGraph?.url).toBe(`${SITE_URL}/precios`)
    expect(meta.openGraph?.title).toBe(`Precios y Planes | ${SITE_NAME}`)
    expect(meta.openGraph?.locale).toBe('es_AR')

    const images = Array.isArray(meta.openGraph?.images) ? meta.openGraph.images : []
    expect(images).toHaveLength(1)
    expect(images[0]).toMatchObject({
      url: OG_IMAGE_PATH,
      secureUrl: OG_IMAGE_URL,
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
      type: OG_IMAGE_TYPE,
    })

    expect(meta.twitter).toMatchObject({
      card: 'summary_large_image',
      title: `Precios y Planes | ${SITE_NAME}`,
    })
  })

  it('normalizes root and relative URLs cleanly', () => {
    expect(buildAbsoluteUrl('/')).toBe(`${SITE_URL}/`)
    expect(buildAbsoluteUrl('cotizador')).toBe(`${SITE_URL}/cotizador`)
    expect(buildAbsoluteUrl('/portafolio')).toBe(`${SITE_URL}/portafolio`)
  })

  it('ships valid 1200x630 OG assets under 300 KB for WhatsApp, IG, Facebook and Telegram', async () => {
    const publicDir = path.resolve(process.cwd(), 'public')
    const assets = ['og-image.png', 'og-image.jpg', 'og-image.webp']

    for (const file of assets) {
      const fullPath = path.join(publicDir, file)
      const stat = await fs.stat(fullPath)
      const meta = await sharp(fullPath).metadata()

      expect(meta.width, `${file} width`).toBe(1200)
      expect(meta.height, `${file} height`).toBe(630)
      expect(stat.size, `${file} size < 300 KB`).toBeLessThan(300 * 1024)
      if (file === 'og-image.jpg') {
        expect(meta.isProgressive, 'og-image.jpg must be baseline (not progressive)').toBe(false)
        expect(stat.size, 'og-image.jpg size < 150 KB').toBeLessThan(150 * 1024)
      }
      if (file === 'og-image.png') {
        expect(meta.palette, 'og-image.png must be standard RGB (not palette)').not.toBe(true)
      }
    }
  })
})
