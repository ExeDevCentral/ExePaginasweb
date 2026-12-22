/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import dynamic from 'next/dynamic'
import type { Metadata } from 'next'
import SiteHeader from '@/components/layout/SiteHeader'
import Footer from '@/components/layout/Footer'
import MobilePricingView from '@/components/mobile/MobilePricingView'
import { buildSocialMetadata } from '@/shared/seo/socialMetadata'

export const metadata: Metadata = buildSocialMetadata({
  title: 'Precios y Planes de Desarrollo Web',
  description:
    'Consultá planes transparentes para tu página web, tienda online o sistema a medida y calculá el retorno de tu inversión.',
  canonical: '/precios',
})

const Pricing = dynamic(() => import('@/components/Pricing/Pricing'), {
  loading: () => (
    <div className="flex min-h-screen items-center justify-center text-cyan-300">
      Cargando planes...
    </div>
  ),
})

export default function PreciosPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="block md:hidden">
          <MobilePricingView />
        </div>
        <div className="hidden md:block pt-16">
          <Pricing />
        </div>
        <div className="pb-24 md:pb-0">
          <Footer />
        </div>
      </main>
    </>
  )
}
