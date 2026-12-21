/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import type { Metadata } from 'next'
import TermsOfService from '@/views/TermsOfService'
import { buildSocialMetadata } from '@/shared/seo/socialMetadata'

export const metadata: Metadata = buildSocialMetadata({
  title: 'Términos y Condiciones del Servicio',
  description:
    'Términos y condiciones legales de uso de los servicios y sistemas de ExePaginasWeb.',
  canonical: '/terminos',
})

export default function TerminosPage() {
  return <TermsOfService />
}
