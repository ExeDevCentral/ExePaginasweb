/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * Persistencia de SiteHeader fuera de `app/template.tsx` para evitar desmontar
 * `LiquidIslandNavbar` y `MegaPanel` en cada cambio de ruta.
 */
import { createContext } from 'react'

export const SITE_HEADER_ROUTES = [
  '/classic',
  '/soluciones',
  '/precios',
  '/portafolio',
  '/demos',
  '/linux',
  '/cotizador',
] as const

export const SiteHeaderPersistenceContext = createContext<boolean>(false)

export function shouldRenderPersistentSiteHeader(pathname: string | null | undefined): boolean {
  const normalized = (pathname || '/').replace(/\/+$/, '') || '/'
  return SITE_HEADER_ROUTES.includes(normalized as (typeof SITE_HEADER_ROUTES)[number])
}
