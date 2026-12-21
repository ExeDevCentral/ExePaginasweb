/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { isDashboardView, setTabInUrl, DashboardView } from '../core/domain/dashboard/DashboardView'
import { smoothScrollTo } from '@/shared/scrollUtils'

export type { DashboardView }
export type DashboardMode = 'admin' | 'client'

export interface UseDashboardNavigationResult {
  activeView: DashboardView
  viewMode: DashboardMode
  visitedTabs: Set<DashboardView>
  setViewMode: (mode: DashboardMode) => void
  handleTabChange: (tabId: DashboardView) => void
  setSidebarOpen: (open: boolean) => void
  sidebarOpen: boolean
}

export function useDashboardNavigation(): UseDashboardNavigationResult {
  const searchParams = useSearchParams()
  const tabParam = (searchParams.get('tab') || searchParams.get('view')) as DashboardView | null

  const [activeView, setActiveView] = useState<DashboardView>(
    isDashboardView(tabParam) ? tabParam : 'overview'
  )
  const [viewMode, setViewMode] = useState<DashboardMode>('admin')
  const [visitedTabs, setVisitedTabs] = useState<Set<DashboardView>>(
    () => new Set([isDashboardView(tabParam) ? tabParam : 'overview'])
  )
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // guardrail-ok(useEffect): sincroniza activeView con query params tab/view o ancla #linux
  useEffect(() => {
    const tab = searchParams.get('tab') || searchParams.get('view')
    if (isDashboardView(tab)) {
      setActiveView(tab)
      setVisitedTabs((prev) => {
        if (prev.has(tab)) return prev
        const next = new Set(prev)
        next.add(tab)
        return next
      })
      return
    }

    if (typeof window !== 'undefined' && window.location.hash === '#linux') {
      setActiveView('services')
      setVisitedTabs((prev) => {
        if (prev.has('services')) return prev
        const next = new Set(prev)
        next.add('services')
        return next
      })
    }
  }, [searchParams])

  const handleTabChange = useCallback((tabId: DashboardView) => {
    setActiveView((current) => {
      if (current === tabId) return current
      return tabId
    })
    setVisitedTabs((prev) => {
      if (prev.has(tabId)) return prev
      const next = new Set(prev)
      next.add(tabId)
      return next
    })
    if (typeof window !== 'undefined') {
      const { pathname, search } = setTabInUrl(tabId, window.location.href)
      window.history.replaceState(null, '', pathname + search)
      if (window.scrollY > 120) {
        smoothScrollTo(0, 0)
      }
    }
    setSidebarOpen(false)
  }, [])

  return {
    activeView,
    viewMode,
    visitedTabs,
    setViewMode,
    handleTabChange,
    sidebarOpen,
    setSidebarOpen,
  }
}
