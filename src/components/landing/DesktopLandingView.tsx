/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * DesktopLandingView: Vista integral y profunda de arquitectura de software para escritorio.
 * Desacoplada de mobile para asegurar carga diferida y cero desperdicio de DOM en celulares.
 */
'use client'

import React from 'react'
import OptimusScaleHero from '@/components/Hero/OptimusScaleHero'
import OwnershipVsSubscription from '@/components/shared/OwnershipVsSubscription'
import HowWeWorkSection from '@/components/landing/HowWeWorkSection'
import PortfolioSection from '@/components/Portfolio/PortfolioSection'
import ContactSection from '@/components/landing/ContactSection'
import Footer from '@/components/layout/Footer'

export default function DesktopLandingView() {
  return (
    <>
      <OptimusScaleHero />
      <div className="[content-visibility:auto] [contain-intrinsic-size:1px_950px]">
        <OwnershipVsSubscription />
      </div>
      <div className="[content-visibility:auto] [contain-intrinsic-size:1px_780px]">
        <HowWeWorkSection />
      </div>
      <div className="[content-visibility:auto] [contain-intrinsic-size:1px_900px]">
        <PortfolioSection featuredOnly />
      </div>
      <div className="[content-visibility:auto] [contain-intrinsic-size:1px_850px]">
        <ContactSection />
        <Footer showContactControls />
      </div>
    </>
  )
}
