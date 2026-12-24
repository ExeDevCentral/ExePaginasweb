/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Face Classic: Wraps the existing HomePage without touching business logic or integrations.
 */
'use client'

import { useEffect, useLayoutEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import ErrorBoundary from '@/components/layout/ErrorBoundary'
import SiteHeader from '@/components/layout/SiteHeader'
import BrandIntroSplash from '@/components/layout/BrandIntroSplash'
import MobileLandingView from '@/components/landing/MobileLandingView'
import DesktopLandingView from '@/components/landing/DesktopLandingView'
import { FaceReturnDock } from '@/shared/FaceReturnDock'
import {
  NAVBAR_SCROLL_OFFSET,
  resetScrollToTop,
  scrollToAnchorWithSettle,
} from '@/shared/scrollUtils'
import ContactTabs from '@/components/chat/ContactTabs'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

const DeferredChatWidget = dynamic(() => import('@/components/chat/DeferredChatWidget'), {
  ssr: false,
})

type ViewportMode = 'ssr' | 'mobile' | 'desktop'

export default function ClassicFaceView() {
  const [viewportMode, setViewportMode] = useState<ViewportMode>('ssr')

  // Sincroniza rama móvil vs escritorio antes del primer paint para evitar nodos #contact ocultos duplicados
  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return

    const mql = window.matchMedia('(min-width: 768px)')
    const syncViewport = (matches: boolean) => {
      setViewportMode(matches ? 'desktop' : 'mobile')
    }

    syncViewport(mql.matches)

    const handleChange = (event: MediaQueryListEvent) => {
      syncViewport(event.matches)
    }

    mql.addEventListener('change', handleChange)
    return () => mql.removeEventListener('change', handleChange)
  }, [])

  // Restaura anclas antes del primer paint tras resolver el viewport y conserva el inicio limpio sin hash
  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined' || viewportMode === 'ssr') return

    if (window.location.hash === '#contact') {
      return scrollToAnchorWithSettle('#contact', {
        offset: NAVBAR_SCROLL_OFFSET,
        immediate: true,
      })
    }

    if (!window.location.hash) {
      resetScrollToTop()
    }
    return undefined
  }, [viewportMode])

  const showMobile = viewportMode === 'ssr' || viewportMode === 'mobile'
  const showDesktop = viewportMode === 'ssr' || viewportMode === 'desktop'

  return (
    <ErrorBoundary>
      <div data-face="classic" className="min-h-screen bg-transparent text-primary-text">
        <BrandIntroSplash />
        <SiteHeader />

        <main id="inicio">
          {showMobile && (
            <div className="block md:hidden">
              <MobileLandingView />
            </div>
          )}

          {showDesktop && (
            <div className="hidden md:block">
              <DesktopLandingView />
            </div>
          )}
        </main>

        {/* Umbral de versiones: doble hover para volver a elegir Classic o V2 */}
        <FaceReturnDock currentFace="classic" />

        <ContactTabs />
        <DeferredChatWidget />
      </div>
    </ErrorBoundary>
  )
}
