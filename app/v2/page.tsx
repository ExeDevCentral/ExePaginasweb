/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * App Router entry for V2 Face (`/v2`) — AWS Cloud Utility Web.
 */
import type { Metadata } from 'next'
import V2CloudUtilityApp from '@/faces/v2/V2CloudUtilityApp'
import { buildSocialMetadata } from '@/shared/seo/socialMetadata'

export const metadata: Metadata = buildSocialMetadata({
  title: 'Cloud Utility & Servicios Directos (V2)',
  description:
    'Diagnóstico en vivo de infraestructura web y catálogo directo de páginas web, tiendas online y sistemas a medida.',
  canonical: '/v2',
})

export default function V2Page() {
  return <V2CloudUtilityApp />
}
