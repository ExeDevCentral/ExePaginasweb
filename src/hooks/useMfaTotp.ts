/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * useMfaTotp: Hook profundo para gestionar autenticación de dos factores TOTP (RFC 6238)
 * en Supabase Auth (compatible con Contraseñas de Apple, Google Authenticator, 1Password y Authy),
 * funcionando en conjunto tanto con Google OAuth como con email/contraseña.
 */
'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '@/core/infra/supabase/client'
import {
  evaluateMfaRequirement,
  isValidTotpCode,
  sanitizeTotpCode,
  type AuthenticatorAssuranceLevel,
  type MfaAuditAction,
  type MfaRequirementState,
} from '@/core/domain/auth/mfaPolicy'

async function recordMfaAudit(
  action: MfaAuditAction,
  meta?: {
    factorId?: string | undefined
    aal?: AuthenticatorAssuranceLevel | undefined
    context?: string | undefined
  }
) {
  try {
    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token
    if (!token) return
    await fetch('/api/auth/mfa-audit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action,
        factorId: meta?.factorId ?? null,
        aal: meta?.aal ?? null,
        context: meta?.context ?? null,
      }),
    })
  } catch {
    // Trazabilidad best-effort: nunca bloquea el flujo de autenticación
  }
}

export interface TotpFactorSummary {
  id: string
  friendlyName: string
  status: 'verified' | 'unverified'
  createdAt: string
}

export interface TotpEnrollmentData {
  factorId: string
  qrCode: string
  secret: string
  uri: string
}

export interface UseMfaTotpOptions {
  enabled?: boolean
  isAdmin?: boolean
  enforceForAdmin?: boolean
}

export function useMfaTotp({
  enabled = true,
  isAdmin = false,
  enforceForAdmin = true,
}: UseMfaTotpOptions = {}) {
  const [loading, setLoading] = useState(enabled)
  const [currentLevel, setCurrentLevel] = useState<AuthenticatorAssuranceLevel>(null)
  const [nextLevel, setNextLevel] = useState<AuthenticatorAssuranceLevel>(null)
  const [factors, setFactors] = useState<TotpFactorSummary[]>([])
  const [enrollment, setEnrollment] = useState<TotpEnrollmentData | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refreshStatus = useCallback(async () => {
    if (!enabled || !isSupabaseConfigured()) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const [aalRes, factorsRes] = await Promise.all([
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
        supabase.auth.mfa.listFactors(),
      ])

      if (aalRes.error) throw aalRes.error
      if (factorsRes.error) throw factorsRes.error

      setCurrentLevel((aalRes.data?.currentLevel as AuthenticatorAssuranceLevel) ?? null)
      setNextLevel((aalRes.data?.nextLevel as AuthenticatorAssuranceLevel) ?? null)

      const totpFactors: TotpFactorSummary[] = (factorsRes.data?.totp ?? []).map((f) => ({
        id: f.id,
        friendlyName: f.friendly_name || 'App Autenticadora',
        status: f.status === 'verified' ? 'verified' : 'unverified',
        createdAt: f.created_at,
      }))
      setFactors(totpFactors)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo consultar el estado de 2FA.')
    } finally {
      setLoading(false)
    }
  }, [enabled])

  // guardrail-ok(useEffect): sync MFA assurance level and factors with Supabase Auth
  useEffect(() => {
    void refreshStatus()
  }, [refreshStatus])

  const verifiedFactors = factors.filter((f) => f.status === 'verified')
  const hasVerifiedTotp = verifiedFactors.length > 0

  const requirementState: MfaRequirementState = evaluateMfaRequirement({
    currentLevel,
    nextLevel,
    hasVerifiedTotp,
    isAdmin,
    enforceForAdmin,
  })

  /**
   * Inicia el enrolamiento de un nuevo factor TOTP.
   * Limpia previamente cualquier factor TOTP sin verificar para evitar conflictos de nombre.
   */
  const startEnrollment = useCallback(async (friendlyName = 'ExePaginasWeb Admin') => {
    setBusy(true)
    setError(null)
    try {
      const existing = await supabase.auth.mfa.listFactors()
      if (!existing.error && existing.data?.totp) {
        const staleUnverified = existing.data.totp.filter((f) => f.status !== 'verified')
        for (const factor of staleUnverified) {
          await supabase.auth.mfa.unenroll({ factorId: factor.id })
        }
      }

      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName,
        issuer: 'ExePaginasWeb',
      })
      if (enrollError || !data) {
        throw enrollError ?? new Error('No se pudo iniciar la configuración TOTP.')
      }

      const payload: TotpEnrollmentData = {
        factorId: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
        uri: data.totp.uri,
      }
      setEnrollment(payload)
      void recordMfaAudit('mfa_totp_enroll_started', {
        factorId: data.id,
        aal: currentLevel,
        context: friendlyName,
      })
      return payload
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo generar el código QR. Verificá que TOTP esté habilitado en Supabase.'
      setError(msg)
      throw new Error(msg)
    } finally {
      setBusy(false)
    }
  }, [])

  const cancelEnrollment = useCallback(async () => {
    const activeFactorId = enrollment?.factorId
    setEnrollment(null)
    setError(null)
    if (activeFactorId) {
      await supabase.auth.mfa.unenroll({ factorId: activeFactorId }).catch(() => {})
      void recordMfaAudit('mfa_totp_enroll_cancelled', {
        factorId: activeFactorId,
        aal: currentLevel,
      })
    }
  }, [enrollment, currentLevel])

  /**
   * Verifica un código TOTP de 6 dígitos (sirve tanto para confirmar enrolamiento como para login AAL2).
   */
  const verifyCode = useCallback(
    async (rawCode: string, explicitFactorId?: string) => {
      const code = sanitizeTotpCode(rawCode)
      if (!isValidTotpCode(code)) {
        const msg = 'Ingresá un código válido de 6 dígitos.'
        setError(msg)
        throw new Error(msg)
      }

      setBusy(true)
      setError(null)
      const isConfirmingEnrollment = Boolean(enrollment?.factorId)
      let resolvedFactorId = explicitFactorId ?? enrollment?.factorId ?? verifiedFactors[0]?.id
      try {
        if (!resolvedFactorId) {
          const listed = await supabase.auth.mfa.listFactors()
          resolvedFactorId = listed.data?.totp?.find((f) => f.status === 'verified')?.id
        }
        if (!resolvedFactorId) {
          throw new Error('No se encontró un factor TOTP configurado.')
        }

        const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
          factorId: resolvedFactorId,
          code,
        })
        if (verifyError) {
          void recordMfaAudit('mfa_totp_failed', {
            factorId: resolvedFactorId,
            aal: currentLevel,
            context: isConfirmingEnrollment ? 'enroll_confirm' : 'challenge',
          })
          throw new Error('Código incorrecto o vencido. Generá uno nuevo en tu app autenticadora.')
        }

        setEnrollment(null)
        await refreshStatus()
        void recordMfaAudit(isConfirmingEnrollment ? 'mfa_totp_enrolled' : 'mfa_totp_verified', {
          factorId: resolvedFactorId,
          aal: 'aal2',
          context: isConfirmingEnrollment ? 'enroll_confirm' : 'challenge',
        })
        return true
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Error al verificar el código 2FA.'
        setError(msg)
        throw new Error(msg)
      } finally {
        setBusy(false)
      }
    },
    [enrollment, verifiedFactors, refreshStatus, currentLevel]
  )

  const unenrollFactor = useCallback(
    async (factorId: string) => {
      setBusy(true)
      setError(null)
      try {
        const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId })
        if (unenrollError) {
          throw new Error(
            unenrollError.message ||
              'Necesitás una sesión verificada con 2FA (AAL2) para desactivar este factor.'
          )
        }
        void recordMfaAudit('mfa_totp_unenrolled', {
          factorId,
          aal: currentLevel,
        })
        await refreshStatus()
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'No se pudo desactivar el factor TOTP.'
        setError(msg)
        throw new Error(msg)
      } finally {
        setBusy(false)
      }
    },
    [refreshStatus, currentLevel]
  )

  return {
    loading,
    busy,
    error,
    clearError: () => setError(null),
    currentLevel,
    nextLevel,
    factors,
    verifiedFactors,
    hasVerifiedTotp,
    requirementState,
    enrollment,
    refreshStatus,
    startEnrollment,
    cancelEnrollment,
    verifyCode,
    unenrollFactor,
  }
}
