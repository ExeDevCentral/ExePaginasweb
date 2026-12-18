/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * App Router entry for Classic Face (`/classic`).
 */
import type { Metadata } from 'next'
import ClassicFaceView from '@/faces/classic/ClassicFaceView'
import { buildSocialMetadata } from '@/shared/seo/socialMetadata'

export const metadata: Metadata = buildSocialMetadata({
  title: 'Estudio Web & Portafolio',
  description:
    'Explorá proyectos reales, demos interactivas, planes transparentes y cotizá tu página web o sistema a medida.',
  canonical: '/classic',
})

export default function ClassicPage() {
  return <ClassicFaceView />
}
