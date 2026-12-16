/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * TotpSecurityPanel: Panel de enrolamiento y gestión de 2FA TOTP (Contraseñas de Apple,
 * Google Authenticator, 1Password, Authy) para Settings y para el gate del panel Admin.
 */
'use client'

import React, { useState } from 'react'
import {
  ShieldCheck,
  QrCode,
  Copy,
  Check,
  Trash2,
  KeyRound,
  AlertCircle,
  Smartphone,
} from 'lucide-react'
import { toast } from 'sonner'
import { useMfaTotp } from '@/hooks/useMfaTotp'
import { sanitizeTotpCode, isValidTotpCode } from '@/core/domain/auth/mfaPolicy'
import ArchitecturalTag from '@/components/ui/ArchitecturalTag'

interface TotpSecurityPanelProps {
  /** Cuando se usa como gate obligatorio en el panel admin */
  requiredForAdmin?: boolean | undefined
  onVerified?: (() => void) | undefined
}

export default function TotpSecurityPanel({
  requiredForAdmin = false,
  onVerified,
}: Readonly<TotpSecurityPanelProps>) {
  const {
    loading,
    busy,
    error,
    currentLevel,
    verifiedFactors,
    hasVerifiedTotp,
    enrollment,
    startEnrollment,
    cancelEnrollment,
    verifyCode,
    unenrollFactor,
  } = useMfaTotp({ enabled: true })

  const [otpCode, setOtpCode] = useState('')
  const [copiedSecret, setCopiedSecret] = useState(false)

  const handleStartEnroll = async () => {
    setOtpCode('')
    try {
      await startEnrollment(requiredForAdmin ? 'Admin · App Autenticadora' : 'App Autenticadora')
    } catch {
      // El estado `error` del hook lo muestra
    }
  }

  const handleConfirmEnroll = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!enrollment || !isValidTotpCode(otpCode)) return
    try {
      await verifyCode(otpCode, enrollment.factorId)
      setOtpCode('')
      toast.success('2FA TOTP activado', {
        description: 'Tu cuenta ahora requiere código de 6 dígitos (AAL2).',
      })
      onVerified?.()
    } catch {
      // El estado `error` del hook lo muestra
    }
  }

  const handleCopySecret = async () => {
    if (!enrollment?.secret) return
    try {
      await navigator.clipboard.writeText(enrollment.secret)
      setCopiedSecret(true)
      toast.success('Clave secreta copiada')
      setTimeout(() => setCopiedSecret(false), 2000)
    } catch {
      toast.error('No se pudo copiar la clave al portapapeles')
    }
  }

  const handleRemoveFactor = async (factorId: string) => {
    try {
      await unenrollFactor(factorId)
      toast.success('Factor 2FA eliminado')
    } catch (err) {
      toast.error('No se pudo desactivar el factor', {
        description: err instanceof Error ? err.message : undefined,
      })
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 animate-pulse">
        <div className="h-4 w-48 bg-muted rounded mb-3" />
        <div className="h-3 w-72 bg-muted rounded" />
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base sm:text-lg font-bold text-foreground">
              {requiredForAdmin
                ? 'Activá 2FA (TOTP) para desbloquear el Panel Admin'
                : 'Autenticación en 2 Pasos (TOTP)'}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
            Compatible con <strong>Contraseñas de Apple</strong>,{' '}
            <strong>Google Authenticator</strong>, 1Password o Authy. Funciona junto con tu inicio
            de sesión de Google o email.
          </p>
        </div>

        <ArchitecturalTag
          label={
            hasVerifiedTotp
              ? currentLevel === 'aal2'
                ? '2FA · AAL2 ACTIVO'
                : '2FA · CONFIGURADO'
              : '2FA · PENDIENTE'
          }
          tone={hasVerifiedTotp ? 'emerald' : 'amber'}
          size="xs"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Paso de Enrolamiento Activo (QR + Secret + Código de 6 dígitos) */}
      {enrollment ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-1">
          <div className="md:col-span-5 flex flex-col items-center gap-3 p-4 rounded-xl border border-border bg-muted/30">
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs">
              <img
                src={enrollment.qrCode}
                alt="Código QR para app autenticadora TOTP"
                className="w-44 h-44 object-contain"
              />
            </div>
            <div className="w-full space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block text-center">
                Clave manual (si no escaneás el QR)
              </span>
              <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5">
                <code className="text-[11px] font-mono text-foreground truncate flex-1 select-all">
                  {enrollment.secret}
                </code>
                <button
                  type="button"
                  onClick={handleCopySecret}
                  aria-label="Copiar clave secreta TOTP"
                  className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {copiedSecret ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleConfirmEnroll} className="md:col-span-7 space-y-4">
            <div className="space-y-2 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-500" />
                Pasos rápidos (toma menos de 1 minuto):
              </p>
              <ol className="list-decimal list-inside space-y-1">
                <li>
                  Abrí <strong>Contraseñas de Apple</strong> o <strong>Google Authenticator</strong>
                  .
                </li>
                <li>Escaneá el código QR o pegá la clave manual.</li>
                <li>Ingresá abajo el código de 6 dígitos que genera la app.</li>
              </ol>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="totp-enroll-code"
                className="text-xs font-mono uppercase tracking-wider text-muted-foreground block"
              >
                Código de confirmación (6 dígitos)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="totp-enroll-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(sanitizeTotpCode(e.target.value))}
                  placeholder="000000"
                  disabled={busy}
                  className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-center font-mono text-xl font-bold tracking-[0.38em] text-foreground focus:border-emerald-500 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={busy || otpCode.length !== 6}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs sm:text-sm px-4 py-2.5 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{busy ? 'Confirmando...' : 'Confirmar y activar 2FA'}</span>
              </button>
              <button
                type="button"
                onClick={() => void cancelEnrollment()}
                disabled={busy}
                className="rounded-xl border border-border px-4 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      ) : hasVerifiedTotp ? (
        <div className="space-y-3">
          {verifiedFactors.map((factor) => (
            <div
              key={factor.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg border border-border bg-background flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{factor.friendlyName}</p>
                  <p className="text-[11px] font-mono text-muted-foreground">
                    TOTP 6 dígitos · Verificado
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleRemoveFactor(factor.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-medium px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Desactivar</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/25 p-4">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-foreground">
              Protegé tu acceso con códigos de 6 dígitos
            </p>
            <p className="text-xs text-muted-foreground">
              Incluso si alguien accediera a tu cuenta de Google o contraseña, no podrá entrar sin
              tu app autenticadora.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleStartEnroll()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 transition-colors cursor-pointer shrink-0"
          >
            <QrCode className="w-4 h-4" />
            <span>{busy ? 'Generando QR...' : 'Activar TOTP (QR)'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
