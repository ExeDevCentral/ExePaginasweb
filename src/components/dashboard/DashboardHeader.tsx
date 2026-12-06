/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import { motion } from 'framer-motion'
import { ArrowLeft, ShieldCheck, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from '../layout/LanguageSwitcher'
import ThemeToggle from '../layout/ThemeToggle'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { StretchyPillTabs } from '@/shared/kineticMotion'
import type { DashboardView } from './DashboardView'
import type { EcosystemSubTab } from '../services/ServicesPanel'

interface DashboardHeaderProps {
  userEmail?: string | null | undefined
  activeView?: DashboardView | undefined
  activeEcosystemTab?: EcosystemSubTab | undefined
  onNavigate?: ((tab: DashboardView) => void) | undefined
  onOpenEcosystemSubTab?: ((subTab: EcosystemSubTab) => void) | undefined
  onLogout: () => void
}

export function DashboardHeader({
  userEmail,
  activeView = 'overview',
  activeEcosystemTab = 'active',
  onNavigate,
  onOpenEcosystemSubTab,
  onLogout,
}: Readonly<DashboardHeaderProps>) {
  const router = useRouter()
  const navigate = (path: string) => router.push(path)
  const { t } = useTranslation()
  const prefersReducedMotion = useReducedMotion()

  const quickTabs = [
    {
      id: 'q-overview',
      label: t('dashboard.quick_resumen'),
      active: activeView === 'overview',
      onClick: () => onNavigate?.('overview'),
    },
    {
      id: 'q-ecosystem',
      label: t('dashboard.quick_servicios_tienda'),
      active:
        activeView === 'services' &&
        (activeEcosystemTab === 'active' || activeEcosystemTab === 'store'),
      onClick: () =>
        onOpenEcosystemSubTab ? onOpenEcosystemSubTab('active') : onNavigate?.('services'),
    },
    {
      id: 'q-linux',
      label: t('dashboard.quick_linux_pos'),
      active: activeView === 'services' && activeEcosystemTab === 'linux',
      onClick: () =>
        onOpenEcosystemSubTab ? onOpenEcosystemSubTab('linux') : onNavigate?.('services'),
    },
    {
      id: 'q-quoter',
      label: t('dashboard.quick_cotizar'),
      active: activeView === 'services' && activeEcosystemTab === 'quoter',
      onClick: () =>
        onOpenEcosystemSubTab ? onOpenEcosystemSubTab('quoter') : onNavigate?.('services'),
    },
    {
      id: 'q-sla',
      label: t('dashboard.quick_tickets'),
      active: activeView === 'sla',
      onClick: () => onNavigate?.('sla'),
    },
    {
      id: 'q-invoices',
      label: t('dashboard.quick_facturas'),
      active: activeView === 'invoices',
      onClick: () => onNavigate?.('invoices'),
    },
    {
      id: 'q-instagram',
      label: t('dashboard.quick_instagram'),
      active: activeView === 'instagram',
      onClick: () => onNavigate?.('instagram'),
    },
  ]

  return (
    <header className="sticky top-2 z-40 mb-5 p-2.5 sm:px-4 sm:py-3 rounded-2xl bg-card/95 backdrop-blur-xl border border-slate-300/90 dark:border-border shadow-sm flex flex-wrap items-center justify-between gap-3 transition-all duration-300">
      <div className="flex items-center gap-2.5">
        <motion.button
          type="button"
          onClick={() => navigate('/')}
          aria-label={t('dashboard.sitio_web')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-muted/50 hover:bg-muted border border-slate-300/80 dark:border-border text-foreground transition-all cursor-pointer"
          {...(!prefersReducedMotion
            ? { whileHover: { scale: 1.02 }, whileTap: { scale: 0.97 } }
            : {})}
        >
          <ArrowLeft size={13} className="text-[#4361EE] dark:text-[#38BDF8]" />
          <span>{t('dashboard.sitio_web')}</span>
        </motion.button>
      </div>

      {/* Barra central rápida de 1 clic con Stretchy Pill GSAP (clip-path asimétrico lead/trail) */}
      {onNavigate && (
        <div className="hidden xl:block">
          <StretchyPillTabs
            ariaLabel={t('dashboard.cambio_rapido_vista')}
            activeId={quickTabs.find((qt) => qt.active)?.id ?? 'q-overview'}
            onSelect={(id) => quickTabs.find((qt) => qt.id === id)?.onClick()}
            items={quickTabs.map((qt) => ({ id: qt.id, label: qt.label }))}
            containerClassName="inline-flex items-center gap-0.5 p-1 rounded-xl bg-slate-100/90 dark:bg-muted/50 border border-slate-300/85 dark:border-border"
            buttonClassName="px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer"
            defaultPillBgClass="bg-[#4361EE]"
            defaultActiveTextClass="text-white"
            radiusPx={8}
          />
        </div>
      )}

      <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
        <div className="hidden 2xl:flex items-center gap-1.5 text-xs font-mono font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>TLS 1.3</span>
        </div>

        <LanguageSwitcher />

        <div className="p-0.5 rounded-xl bg-muted/40 border border-border flex items-center justify-center">
          <ThemeToggle />
        </div>

        {userEmail && (
          <button
            type="button"
            onClick={() => onNavigate?.('settings')}
            className="hidden sm:block text-xs font-medium text-foreground bg-muted/40 hover:bg-muted px-3 py-1.5 rounded-xl border border-border max-w-[180px] truncate cursor-pointer transition-colors"
            title={t('dashboard.ir_cuenta_ajustes')}
            aria-label={t('dashboard.ir_cuenta_ajustes')}
          >
            {userEmail}
          </button>
        )}

        <button
          type="button"
          onClick={onLogout}
          aria-label={t('dashboard.salir')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 text-xs font-semibold transition-all cursor-pointer active:scale-95"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t('dashboard.salir')}</span>
        </button>
      </div>
    </header>
  )
}

export default DashboardHeader
