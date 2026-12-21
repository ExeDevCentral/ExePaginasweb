/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * Deep Module de metadatos sociales (Open Graph / Twitter / WhatsApp /
 * Instagram / Facebook / Telegram / LinkedIn) para todas las rutas públicas.
 */
import type { Metadata } from 'next'

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://exepaginasweb.com'

export const SITE_URL = rawSiteUrl.replace(/\/+$/, '')
export const SITE_NAME = 'Exe Páginas Web'
export const OG_IMAGE_VERSION = '2026-v4'
export const OG_IMAGE_TYPE = 'image/jpeg'
export const OG_IMAGE_PATH = `/og-image.jpg?v=${OG_IMAGE_VERSION}`
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`
export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630
export const DEFAULT_OG_ALT =
  'Exe Páginas Web — Páginas Web, Tiendas Online y Sistemas a Medida con 100% Código Propio'

export interface SocialMetadataInput {
  /** Título visible en pestaña (usará el template `%s | Exe Páginas Web` en subpáginas) */
  title: string
  /** Título completo para cards de WhatsApp, IG, Facebook, Telegram y X */
  socialTitle?: string
  /** Descripción concisa (ideal <= 160 caracteres para no cortarse en WhatsApp/IG/Telegram) */
  description: string
  /** Ruta canónica empezando por `/` (ej: `/precios`, `/portafolio`, `/`) */
  canonical: string
  /** Texto alternativo de la imagen OG */
  imageAlt?: string
  /** Palabras clave SEO opcionales */
  keywords?: string[]
}

function normalizePath(path: string): string {
  if (!path || path === '/') return '/'
  return path.startsWith('/') ? path : `/${path}`
}

export function buildAbsoluteUrl(path: string): string {
  const normalized = normalizePath(path)
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`
}

/**
 * Construye el bloque completo de Open Graph, Twitter Card y canonical URL
 * compatible con crawlers de Instagram, Facebook, WhatsApp, Telegram, X y LinkedIn.
 */
export function buildSocialMetadata(input: SocialMetadataInput): Metadata {
  const canonicalPath = normalizePath(input.canonical)
  const fullUrl = buildAbsoluteUrl(canonicalPath)
  const socialTitle = input.socialTitle ?? `${input.title} | ${SITE_NAME}`
  const imageAlt = input.imageAlt ?? DEFAULT_OG_ALT

  const fbAppId = process.env.NEXT_PUBLIC_FB_APP_ID

  return {
    title: input.title,
    description: input.description,
    ...(input.keywords ? { keywords: input.keywords } : {}),
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'website',
      locale: 'es_AR',
      alternateLocale: ['es_ES', 'en_US', 'pt_BR'],
      url: fullUrl,
      siteName: SITE_NAME,
      title: socialTitle,
      description: input.description,
      images: [
        {
          url: OG_IMAGE_PATH,
          secureUrl: OG_IMAGE_URL,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          type: OG_IMAGE_TYPE,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: input.description,
      images: [
        {
          url: OG_IMAGE_PATH,
          alt: imageAlt,
        },
      ],
    },
    ...(fbAppId ? { facebook: { appId: fbAppId } } : {}),
  }
}
