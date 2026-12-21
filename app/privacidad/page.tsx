/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import type { Metadata } from 'next'
import PrivacyPolicy from '@/views/PrivacyPolicy'
import { buildSocialMetadata } from '@/shared/seo/socialMetadata'

export const metadata: Metadata = buildSocialMetadata({
  title: 'Política de Privacidad y Protección de Datos',
  description:
    'Información sobre privacidad, seguridad y tratamiento de datos personales en ExePaginasWeb.',
  canonical: '/privacidad',
})

export default function PrivacidadPage() {
  return <PrivacyPolicy />
}
