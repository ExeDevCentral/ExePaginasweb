'use client'

import { ArrowUp } from 'lucide-react'
import { getGlobalLenis } from '@/components/shared/scrollUtils'

export default function BackToTopButton() {
  const scrollToTop = () => {
    const lenis = getGlobalLenis()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (lenis) {
      lenis.scrollTo(0, { duration: reducedMotion ? 0 : 0.85, immediate: reducedMotion })
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
    }
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="inline-flex items-center gap-1.5 text-xs text-slate-600 transition-colors hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 dark:text-slate-400 dark:hover:text-emerald-300"
    >
      <ArrowUp size={14} aria-hidden="true" />
      Volver arriba
    </button>
  )
}
