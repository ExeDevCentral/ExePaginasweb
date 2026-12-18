/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Demo de dashboard de edición de contenidos para teatro (sin Supabase).
 * Se guarda en localStorage. Ideal para mostrarle al cliente cómo funcionará.
 */
import type { Metadata } from 'next'
import { DemoContenidosClient } from './DemoContenidosClient'

export const metadata: Metadata = {
  title: 'Demo Contenidos Teatro | ExeSistemasWEB',
  description: 'Demo de dashboard para editar textos y fotos de un teatro (sin backend)',
  alternates: { canonical: '/demo-contenidos' },
  robots: { index: false, follow: false },
}

export default function DemoContenidosPage() {
  return <DemoContenidosClient />
}
