/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Cliente } from '../core/domain/entities/Cliente'
import type { Notificacion, Ticket } from '../core/domain/entities/Ticket'
import { priorityForTier } from '../core/domain/ticketConfig'
import type { PlanTier } from '../core/domain/planCatalog'
import { SupabaseTicketRepository } from '../core/infra/repositories/SupabaseTicketRepository'
import { queryKeys } from '../core/infra/query/queryKeys'

const repo = new SupabaseTicketRepository()

interface SupportTicketsQueryData {
  tickets: Ticket[]
  openCount: number
  notifications: Notificacion[]
}

const EMPTY_TICKETS_DATA: SupportTicketsQueryData = {
  tickets: [],
  openCount: 0,
  notifications: [],
}

export function useSupportTickets(
  enabled: boolean,
  cliente: Cliente | null,
  planTier: PlanTier,
  planSlug: string | null
) {
  const queryClient = useQueryClient()
  const clienteId = cliente?.id ?? null
  const queryKey = queryKeys.tickets.byCliente(clienteId)

  const { data, isLoading, error } = useQuery({
    queryKey,
    enabled: Boolean(enabled && clienteId),
    staleTime: 1000 * 60 * 2,
    queryFn: async (): Promise<SupportTicketsQueryData> => {
      if (!clienteId) return EMPTY_TICKETS_DATA
      const [tickets, openCount, notifications] = await Promise.all([
        repo.listByClienteId(clienteId),
        repo.countOpenByClienteId(clienteId),
        repo.listNotifications(clienteId),
      ])
      return { tickets, openCount, notifications }
    },
  })

  const refresh = useCallback(async () => {
    if (!enabled || !clienteId) return
    await queryClient.invalidateQueries({ queryKey })
  }, [enabled, clienteId, queryClient, queryKey])

  const createTicketMutation = useMutation({
    mutationFn: async ({
      asunto,
      mensaje,
      categoria,
    }: {
      asunto: string
      mensaje: string
      categoria: string
    }) => {
      if (!clienteId) {
        throw new Error('Perfil de cliente no encontrado. Volvé a iniciar sesión.')
      }
      const prioridad = planTier === 'none' ? 'baja' : priorityForTier(planTier)
      const ticket = await repo.create({
        clienteId,
        asunto,
        mensaje,
        categoria,
        prioridad,
        planSlug,
      })
      await repo.createNotificationForTicket(clienteId, ticket)
      return ticket
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey })
    },
  })

  const markReadMutation = useMutation({
    mutationFn: (notificationId: string) => repo.markNotificationRead(notificationId),
    onSuccess: (_result, notificationId) => {
      queryClient.setQueryData<SupportTicketsQueryData>(queryKey, (prev) => {
        if (!prev) return prev
        return {
          ...prev,
          notifications: prev.notifications.map((n) =>
            n.id === notificationId ? { ...n, leida: true } : n
          ),
        }
      })
    },
  })

  const createTicket = async (asunto: string, mensaje: string, categoria: string) => {
    return createTicketMutation.mutateAsync({ asunto, mensaje, categoria })
  }

  const markRead = async (notificationId: string) => {
    await markReadMutation.mutateAsync(notificationId)
  }

  const activeError = error ?? createTicketMutation.error ?? markReadMutation.error

  return {
    tickets: data?.tickets ?? [],
    notifications: data?.notifications ?? [],
    openCount: data?.openCount ?? 0,
    loading: enabled && clienteId ? isLoading : false,
    submitting: createTicketMutation.isPending,
    error: activeError
      ? activeError instanceof Error
        ? activeError.message
        : 'No se pudieron cargar los tickets'
      : null,
    createTicket,
    refresh,
    markRead,
  }
}
