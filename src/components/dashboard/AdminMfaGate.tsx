/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * AdminMfaGate: Compuerta AAL2 (TOTP de 6 dígitos) para el Panel de Administración.
 * - Si el admin ya tiene TOTP y su sesión está en AAL1 (ej. recién entró con Google), pide el código de 6 dígitos.
 * - Si el admin todavía no activó TOTP, muestra el asistente QR para enrolarlo en < 1 minuto.
 * - Si ya alcanzó AAL2 (o en modo preview local), renderiza el panel de administración.
 */
'use client'

import React from 'react'
import { useMfaTotp } from '@/hooks/useMfaTotp'
import TotpChallengeCard from '@/components/auth/TotpChallengeCard'
import TotpSecurityPanel from '@/components/auth/TotpSecurityPanel'

interface AdminMfaGateProps {
  children: React.ReactNode
  bypass?: boolean
  onVerified?: () => void
  onSwitchToClientView?: () => void
}

export default function AdminMfaGate({
  children,
  bypass = false,
  onVerified,
  onSwitchToClientView,
}: Readonly<AdminMfaGateProps>) {
  const { loading, busy, error, requirementState, verifyCode } = useMfaTotp({
    enabled: !bypass,
    isAdmin: true,
    enforceForAdmin: true,
  })

  if (bypass) {
    return <>{children}</>
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 flex flex-col items-center justify-center gap-3">
        <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono text-muted-foreground">
          Verificando nivel de seguridad AAL2...
        </p>
      </div>
    )
  }

  if (requirementState === 'needs_verification') {
    return (
      <div className="py-6">
        <TotpChallengeCard
          title="Desbloquear Panel Admin"
          subtitle="Tu sesión requiere el código de 6 dígitos de Contraseñas de Apple o Google Authenticator para acceder al panel de administración."
          busy={busy}
          error={error}
          onVerify={async (code) => {
            await verifyCode(code)
            onVerified?.()
          }}
          {...(onSwitchToClientView
            ? {
                onCancelOrLogout: onSwitchToClientView,
                cancelLabel: 'Volver a Vista Cliente',
              }
            : {})}
        />
      </div>
    )
  }

  if (requirementState === 'needs_enrollment') {
    return (
      <div className="max-w-3xl mx-auto py-4 space-y-4">
        <TotpSecurityPanel requiredForAdmin onVerified={onVerified} />
        {onSwitchToClientView && (
          <div className="text-center">
            <button
              type="button"
              onClick={onSwitchToClientView}
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              ← Volver a Vista Cliente por ahora
            </button>
          </div>
        )}
      </div>
    )
  }

  return <>{children}</>
}
