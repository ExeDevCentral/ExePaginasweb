/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import dynamic from 'next/dynamic'
import type { Metadata } from 'next'
import SiteHeader from '@/components/layout/SiteHeader'
import Footer from '@/components/layout/Footer'
import MobileDemosView from '@/components/mobile/MobileDemosView'
import { buildSocialMetadata } from '@/shared/seo/socialMetadata'

export const metadata: Metadata = buildSocialMetadata({
  title: 'Demos Interactivas en Vivo',
  description:
    'Probá demos reales de sitios y sistemas para salones, gimnasios, inmobiliarias y cafeterías creados por Exe Páginas Web.',
  canonical: '/demos',
})

const DemoZone = dynamic(() => import('@/components/DemoZone/DemoZone'), {
  loading: () => (
    <div className="flex min-h-screen items-center justify-center text-cyan-300">
      Cargando demos...
    </div>
  ),
})

export default function DemosPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="block md:hidden">
          <MobileDemosView />
        </div>
        <div className="hidden md:block pt-16">
          <DemoZone />
          <Footer />
        </div>
      </main>
    </>
  )
}
