/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import type { Metadata } from 'next'
import StorePage from '@/components/store/StorePage'
import { buildSocialMetadata } from '@/shared/seo/socialMetadata'

export const metadata: Metadata = buildSocialMetadata({
  title: 'Tienda de Servicios y Mantenimiento Web',
  description:
    'Contratá abonos de mantenimiento web, soporte técnico y horas de desarrollo a medida para tu negocio.',
  canonical: '/tienda',
})

export default function TiendaPage() {
  return <StorePage />
}
