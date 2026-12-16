/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Crown, RefreshCw, Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { KineticStage, StretchyPillTabs } from '@/shared/kineticMotion'
import type { Cliente } from '../../core/domain/entities/Cliente'
import type { Suscripcion } from '../../core/domain/entities/Suscripcion'
import type { Pago } from '../../core/domain/entities/Pago'
import type {
  AdminCliente,
  AdminSuscripcion,
  AdminPago,
  AdminTicket,
  AdminStats,
} from '../../core/domain/entities/AdminDashboard'
import type { PlanTier } from '../../core/domain/planCatalog'
import type { DashboardView, DashboardMode } from '../../hooks/useDashboardNavigation'
import type { EffectiveTenant } from '../../hooks/useDemoData'
import { useSupportTickets } from '../../hooks/useSupportTickets'
import { getLocalizedPlanTheme } from './planDashboardConfig'
import ClientDashboard from './ClientDashboard'
import AdminDashboardView from './AdminDashboardView'
import AdminMfaGate from './AdminMfaGate'
import OnboardingWizard from './OnboardingWizard'
import DashboardHeader from './DashboardHeader'
import PanelErrorBoundary from './PanelErrorBoundary'
import WorkGroupsPanel from '../workgroups/WorkGroupsPanel'
import ServicesPanel, { type EcosystemSubTab } from '../services/ServicesPanel'
import SLADashboard from '../sla/SLADashboard'
import InvoicesPanel from '../invoices/InvoicesPanel'
import InstagramStudioPanel from './InstagramStudioPanel'
import SettingsPanel from './SettingsPanel'
import SupportTicketPanel, { type TicketDraft } from './SupportTicketPanel'
import CheckoutModal from '../store/CheckoutModal'
import type { PlanData } from '../store/PlanCard'

interface DashboardViewportProps {
  userEmail?: string | null | undefined
  role: string | null
  isPreview: boolean
  isAdmin: boolean
  viewMode: DashboardMode
  activeView: DashboardView
  visitedTabs: Set<DashboardView>
  activeEcosystemTab?: EcosystemSubTab | undefined
  onNavigate: (tab: DashboardView) => void
  onOpenEcosystemSubTab?: ((subTab: EcosystemSubTab) => void) | undefined
  onToggleViewMode: (mode: DashboardMode) => void
  onOpenSidebar: () => void
  onLogout: () => void
  effectiveCliente: Cliente | null
  effectiveTier: PlanTier | null
  effectiveSuscripciones: Suscripcion[]
  effectivePagos: Pago[]
  effectiveTenantId: string
  currentTenant: EffectiveTenant | null
  clientLoading: boolean
  onRefreshClient: () => void
  adminLoading: boolean
  adminClientes: AdminCliente[]
  adminSuscripciones: AdminSuscripcion[]
  adminPagos: AdminPago[]
  adminTickets: AdminTicket[]
  adminStats: AdminStats
  onRefreshAdmin: () => void
  onOnboardingComplete: () => void
  ticketPanelOpen?: boolean | undefined
  onSetTicketPanelOpen?: ((open: boolean) => void) | undefined
}

export function DashboardViewport({
  userEmail,
  role,
  isPreview,
  isAdmin,
  viewMode,
  activeView,
  activeEcosystemTab = 'active',
  onNavigate,
  onOpenEcosystemSubTab,
  onToggleViewMode,
  onOpenSidebar,
  onLogout,
  effectiveCliente,
  effectiveTier,
  effectiveSuscripciones,
  effectivePagos,
  effectiveTenantId,
  currentTenant,
  clientLoading,
  onRefreshClient,
  adminLoading,
  adminClientes,
  adminSuscripciones,
  adminPagos,
  adminTickets,
  adminStats,
  onRefreshAdmin,
  onOnboardingComplete,
  ticketPanelOpen: controlledTicketOpen,
  onSetTicketPanelOpen,
}: DashboardViewportProps) {
  const { t } = useTranslation()

  const [internalTicketOpen, setInternalTicketOpen] = useState(false)
  const [ticketDraft, setTicketDraft] = useState<TicketDraft | null>(null)
  const [selectedCheckoutPlan, setSelectedCheckoutPlan] = useState<PlanData | null>(null)

  const isTicketModalOpen = controlledTicketOpen ?? internalTicketOpen
  const setTicketModalOpen = useCallback(
    (open: boolean) => {
      if (onSetTicketPanelOpen) onSetTicketPanelOpen(open)
      else setInternalTicketOpen(open)
    },
    [onSetTicketPanelOpen]
  )

  const resolvedTier: PlanTier = effectiveTier ?? 'none'
  const planSlug = effectiveSuscripciones[0]?.plan?.slug ?? effectivePagos[0]?.plan_slug ?? null
  const activeTheme =
    resolvedTier !== 'none'
      ? getLocalizedPlanTheme(resolvedTier, t)
      : getLocalizedPlanTheme('basico', t)

  const {
    tickets,
    openCount,
    submitting,
    error: ticketError,
    createTicket,
    refresh: refreshTickets,
  } = useSupportTickets(true, effectiveCliente, resolvedTier, planSlug)

  const openTicketWithDraft = useCallback(
    (draft?: TicketDraft) => {
      setTicketDraft(draft ?? null)
      setTicketModalOpen(true)
    },
    [setTicketModalOpen]
  )

  const handleGlobalRefresh = useCallback(() => {
    onRefreshClient()
    refreshTickets()
  }, [onRefreshClient, refreshTickets])

  const adminPanel = (
    <PanelErrorBoundary panelName={t('dashboard.panel_admin')}>
      <AdminMfaGate
        bypass={isPreview}
        onVerified={onRefreshAdmin}
        onSwitchToClientView={() => onToggleViewMode('client')}
      >
        <AdminDashboardView
          clientes={adminClientes}
          suscripciones={adminSuscripciones}
          pagos={adminPagos}
          tickets={adminTickets}
          stats={adminStats}
          onRefresh={onRefreshAdmin}
          refreshing={adminLoading}
        />
      </AdminMfaGate>
    </PanelErrorBoundary>
  )

  return (
    <div className="flex-1 min-w-0 flex flex-col min-h-screen">
      {/* Mobile Header Bar */}
      <div className="md:hidden flex items-center justify-between p-3.5 bg-card border-b border-border sticky top-0 z-40">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label={t('dashboard.abrir_navegacion')}
          className="p-2 rounded-xl bg-muted/40 text-foreground border border-border cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-bold text-foreground text-sm tracking-tight">ExeSistemasWEB</span>
        <button
          type="button"
          onClick={onLogout}
          aria-label={t('dashboard.salir')}
          className="text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-3 py-1.5 rounded-xl border border-rose-500/20 cursor-pointer"
        >
          {t('dashboard.salir')}
        </button>
      </div>

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 space-y-4 p-3 sm:space-y-6 sm:p-6 lg:p-8 xl:px-10 2xl:px-12 w-full">
        <DashboardHeader
          userEmail={isPreview ? 'john.carter@dashdark.io' : userEmail}
          activeView={activeView}
          activeEcosystemTab={activeEcosystemTab}
          onNavigate={onNavigate}
          onOpenEcosystemSubTab={onOpenEcosystemSubTab}
          onLogout={onLogout}
        />

        {/* Super Admin Control Bar */}
        {!isPreview && isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-[1px] rounded-2xl bg-gradient-to-r from-amber-500/40 via-yellow-500/30 to-amber-500/40 mb-5"
          >
            <div className="bg-card border border-border p-4 sm:p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-md">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400 font-bold font-mono">
                      {t('dashboard.super_admin')}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  </div>
                  <p className="text-muted-foreground text-xs font-medium">
                    {viewMode === 'admin'
                      ? t('dashboard.consola_central_operativa')
                      : t('dashboard.vista_cliente_activa')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <StretchyPillTabs
                  ariaLabel={t('dashboard.super_admin')}
                  activeId={viewMode === 'admin' ? 'admin' : 'client'}
                  onSelect={(mode) => {
                    onToggleViewMode(mode)
                    onNavigate('overview')
                  }}
                  items={[
                    { id: 'admin', label: t('dashboard.consola_admin') },
                    { id: 'client', label: t('dashboard.simular_cliente') },
                  ]}
                  containerClassName="inline-flex bg-muted/50 p-1 rounded-xl border border-border gap-0.5"
                  buttonClassName="px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer"
                  defaultPillBgClass="bg-[#4361EE]"
                  defaultActiveTextClass="text-white"
                  radiusPx={8}
                />

                <button
                  type="button"
                  onClick={() => (viewMode === 'admin' ? onRefreshAdmin() : handleGlobalRefresh())}
                  disabled={clientLoading || adminLoading}
                  className="p-2 rounded-xl border border-border bg-muted/40 hover:bg-muted text-foreground transition-all cursor-pointer"
                >
                  <RefreshCw
                    size={16}
                    className={
                      clientLoading || adminLoading
                        ? 'animate-spin text-amber-500'
                        : 'text-muted-foreground'
                    }
                  />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Dashboard Views con Secuencia Coreográfica GSAP: Blur Exit (.15s) -> Mask Reveal (.5s) -> Stagger (.4s) */}
        <KineticStage
          activeKey={
            !isPreview && isAdmin && viewMode === 'admin' && activeView === 'overview'
              ? 'admin-overview'
              : activeView === 'services'
                ? `services-${activeEcosystemTab}`
                : activeView
          }
        >
          {!isPreview && isAdmin && viewMode === 'admin' && activeView === 'overview' ? (
            adminPanel
          ) : !isPreview &&
            !currentTenant &&
            effectiveCliente &&
            effectiveTier !== 'none' &&
            activeView === 'overview' ? (
            <PanelErrorBoundary panelName="Onboarding">
              <div data-kinetic-item>
                <OnboardingWizard
                  cliente={effectiveCliente}
                  planTier={effectiveTier ?? 'basico'}
                  onComplete={onOnboardingComplete}
                />
              </div>
            </PanelErrorBoundary>
          ) : (
            <>
              {activeView === 'admin' && adminPanel}

              {activeView === 'overview' && (
                <PanelErrorBoundary panelName="Resumen Cliente">
                  <ClientDashboard
                    planTier={resolvedTier}
                    cliente={effectiveCliente}
                    suscripciones={effectiveSuscripciones}
                    pagos={effectivePagos}
                    onRefresh={handleGlobalRefresh}
                    refreshing={clientLoading}
                    onLogout={onLogout}
                    onNavigate={onNavigate}
                    onOpenEcosystemSubTab={onOpenEcosystemSubTab}
                    onOpenTicketModal={openTicketWithDraft}
                    onSelectCheckoutPlan={(plan) => setSelectedCheckoutPlan(plan)}
                  />
                </PanelErrorBoundary>
              )}

              {activeView === 'services' && (
                <PanelErrorBoundary panelName="Servicios">
                  <div
                    data-kinetic-item
                    className="rounded-2xl bg-card border border-slate-300/85 dark:border-border p-4 sm:p-6 shadow-xs"
                  >
                    <ServicesPanel
                      tenantId={effectiveTenantId}
                      initialSubTab={activeEcosystemTab}
                      onOpenTicket={openTicketWithDraft}
                      onSelectCheckoutPlan={(plan) => setSelectedCheckoutPlan(plan)}
                    />
                  </div>
                </PanelErrorBoundary>
              )}

              {activeView === 'workgroups' && (
                <PanelErrorBoundary panelName="Equipo">
                  <div
                    data-kinetic-item
                    className="rounded-2xl bg-card border border-slate-300/85 dark:border-border p-4 sm:p-6 shadow-xs"
                  >
                    <WorkGroupsPanel tenantId={effectiveTenantId} />
                  </div>
                </PanelErrorBoundary>
              )}

              {activeView === 'sla' && (
                <PanelErrorBoundary panelName="SLA">
                  <div
                    data-kinetic-item
                    className="rounded-2xl bg-card border border-slate-300/85 dark:border-border p-4 sm:p-6 shadow-xs"
                  >
                    <SLADashboard
                      tenantId={effectiveTenantId}
                      tickets={tickets}
                      openCount={openCount}
                      onOpenTicket={openTicketWithDraft}
                    />
                  </div>
                </PanelErrorBoundary>
              )}

              {activeView === 'invoices' && (
                <PanelErrorBoundary panelName="Facturas">
                  <div
                    data-kinetic-item
                    className="rounded-2xl bg-card border border-slate-300/85 dark:border-border p-4 sm:p-6 shadow-xs"
                  >
                    <InvoicesPanel
                      tenantId={effectiveTenantId}
                      pagos={effectivePagos}
                      onOpenTicket={() =>
                        openTicketWithDraft({
                          asunto: 'Consulta sobre facturación / comprobantes',
                          categoria: 'consulta',
                        })
                      }
                      onRefresh={handleGlobalRefresh}
                    />
                  </div>
                </PanelErrorBoundary>
              )}

              {activeView === 'instagram' && (
                <PanelErrorBoundary panelName="Mesa Editorial IG">
                  <div data-kinetic-item>
                    <InstagramStudioPanel />
                  </div>
                </PanelErrorBoundary>
              )}

              {activeView === 'settings' && (
                <PanelErrorBoundary panelName="Configuración">
                  <div
                    data-kinetic-item
                    className="rounded-2xl bg-card border border-slate-300/85 dark:border-border p-4 sm:p-6 shadow-xs"
                  >
                    <SettingsPanel
                      cliente={effectiveCliente}
                      userEmail={userEmail}
                      role={role}
                      currentTenant={currentTenant}
                      onLogout={onLogout}
                      onRefreshProfile={handleGlobalRefresh}
                    />
                  </div>
                </PanelErrorBoundary>
              )}
            </>
          )}
        </KineticStage>

        {/* Modal Global de Soporte y Tickets (disponible en 1 clic desde cualquier pestaña) */}
        <SupportTicketPanel
          open={isTicketModalOpen}
          onClose={() => setTicketModalOpen(false)}
          theme={activeTheme}
          tier={resolvedTier}
          tickets={tickets}
          openCount={openCount}
          submitting={submitting}
          error={ticketError}
          initialDraft={ticketDraft}
          onSubmit={async (asunto, mensaje, categoria) => {
            await createTicket(asunto, mensaje, categoria)
          }}
        />

        {/* Modal Global de Checkout / Activación de Abono sin Salir del Dashboard */}
        <AnimatePresence>
          {selectedCheckoutPlan && (
            <CheckoutModal
              plan={selectedCheckoutPlan}
              onClose={() => setSelectedCheckoutPlan(null)}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
