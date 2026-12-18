/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import { useTranslation } from 'react-i18next'
import { Users, TrendingUp, Ticket, DollarSign, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { KineticNumber } from '@/shared/kineticMotion'
import type { AdminStats } from '../../../hooks/useAdminDashboard'

interface AdminStatsCardsProps {
  stats: AdminStats
}

export function AdminStatsCards({ stats }: AdminStatsCardsProps) {
  const { t } = useTranslation()
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div
        data-kinetic-item
        className="rounded-xl border border-border bg-card p-6 shadow-sm hover:border-accent-cyan/30 transition-all group"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Total Clientes
            </p>
            <h3 className="text-3xl font-black text-foreground mt-2 font-montserrat">
              <KineticNumber formatted={String(stats.totalClientes)} />
            </h3>
          </div>
          <div className="w-12 h-12 rounded-lg bg-cyan-600 dark:bg-accent-cyan/10 border border-cyan-700/20 dark:border-accent-cyan/20 flex items-center justify-center text-white group-hover:scale-105 transition-transform">
            <Users className="w-6 h-6" />
          </div>
        </div>
        <p className="text-xs text-primary dark:text-accent-cyan mt-4 font-mono font-medium">
          {stats.sinPlan} sin plan activo · {stats.totalClientes - stats.sinPlan} activos
        </p>
      </div>

      <div
        data-kinetic-item
        className="rounded-xl border border-border bg-card p-6 shadow-sm hover:border-yellow-500/30 transition-all group"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Abonos Activos
            </p>
            <h3 className="text-3xl font-black text-foreground mt-2 font-montserrat">
              <KineticNumber
                formatted={String(stats.planBasico + stats.planAvanzado + stats.planPremium)}
              />
            </h3>
          </div>
          <div className="w-12 h-12 rounded-lg bg-amber-600 dark:bg-amber-500/10 border border-amber-700/20 dark:border-amber-500/20 flex items-center justify-center text-white group-hover:scale-105 transition-transform">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-4 font-mono flex gap-2 font-semibold">
          <span className="text-blue-600 dark:text-blue-400">B: {stats.planBasico}</span>
          <span className="text-emerald-700 dark:text-emerald-400">A: {stats.planAvanzado}</span>
          <span className="text-purple-700 dark:text-accent-magenta">P: {stats.planPremium}</span>
        </p>
      </div>

      <div
        data-kinetic-item
        className="rounded-xl border border-border bg-card p-6 shadow-sm hover:border-accent-magenta/30 transition-all group"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Soporte Pendiente
            </p>
            <h3 className="text-3xl font-black text-foreground mt-2 font-montserrat">
              <KineticNumber formatted={String(stats.ticketsAbiertos)} />
            </h3>
          </div>
          <div className="w-12 h-12 rounded-lg bg-fuchsia-600 dark:bg-accent-magenta/10 border border-fuchsia-700/20 dark:border-accent-magenta/20 flex items-center justify-center text-white group-hover:scale-105 transition-transform">
            <Ticket className="w-6 h-6" />
          </div>
        </div>
        <div className="text-xs text-accent-magenta mt-4 font-mono font-medium flex items-center gap-1.5">
          {stats.ticketsAbiertos > 0 ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{t('admin.needs_attention')}</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-emerald-700 dark:text-emerald-400">Soporte al día</span>
            </>
          )}
        </div>
      </div>

      <div
        data-kinetic-item
        className="rounded-xl border border-border bg-card p-6 shadow-sm hover:border-emerald-500/30 transition-all group"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Ingresos Aprobados
            </p>
            <h3 className="text-xl font-bold text-foreground mt-2 font-montserrat">
              <KineticNumber formatted={`$${stats.ingresosTotalesARS.toLocaleString('es-AR')}`} />{' '}
              <span className="text-[10px] text-muted-foreground">ARS</span>
            </h3>
            <h3 className="text-lg font-bold text-foreground/80 font-montserrat">
              <KineticNumber formatted={`$${stats.ingresosTotalesUSD.toLocaleString('en-US')}`} />{' '}
              <span className="text-[10px] text-muted-foreground">USD</span>
            </h3>
          </div>
          <div className="w-12 h-12 rounded-lg bg-emerald-600 dark:bg-emerald-500/10 border border-emerald-700/20 dark:border-emerald-500/20 flex items-center justify-center text-white group-hover:scale-105 transition-transform">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
        <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-2 font-mono font-medium">
          Total acumulado histórico
        </p>
      </div>
    </div>
  )
}
