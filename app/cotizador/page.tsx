/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import type { Metadata } from 'next'
import QuoteBuilder from '@/components/QuoteBuilder/QuoteBuilder'
import { buildSocialMetadata } from '@/shared/seo/socialMetadata'

export const metadata: Metadata = buildSocialMetadata({
  title: 'Cotizador Online de Webs y Sistemas',
  description:
    'Cotizá tu página web, tienda online o sistema a medida en minutos. Elegí las funciones y recibí un presupuesto estimado al instante.',
  canonical: '/cotizador',
})

export default function CotizadorPage() {
  return <QuoteBuilder />
}
