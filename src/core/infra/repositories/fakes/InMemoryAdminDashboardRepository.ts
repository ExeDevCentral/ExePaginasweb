/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import { AdminOverview, AdminCliente } from '@/core/domain/entities/AdminDashboard'
import { IAdminDashboardRepository } from '@/core/domain/repositories/IAdminDashboardRepository'

export class InMemoryAdminDashboardRepository implements IAdminDashboardRepository {
  private overview: AdminOverview = {
    clientes: [],
    suscripciones: [],
    pagos: [],
    tickets: [],
  }

  seed(overview?: Partial<AdminOverview>, clientes?: AdminCliente[]) {
    if (overview) this.overview = { ...this.overview, ...overview }
    if (clientes) this.overview.clientes = clientes
  }

  async getAdminOverview(): Promise<AdminOverview> {
    return this.overview
  }

  async resolveTicket(ticketId: string, resolutionText: string): Promise<void> {
    this.overview = {
      ...this.overview,
      tickets: this.overview.tickets.map((ticket) =>
        ticket.id === ticketId
          ? {
              ...ticket,
              estado: 'resuelto',
              respuesta_resolucion: resolutionText,
              fecha_cierre: new Date().toISOString(),
            }
          : ticket
      ),
    }
  }
}
