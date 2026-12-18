/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * TotpChallengeCard: Verificación en 2 pasos (código de 6 dígitos TOTP)
 * compatible con Contraseñas de Apple, Google Authenticator, 1Password y Authy.
 */
'use client'

import React, { useState } from 'react'
import { ShieldCheck, KeyRound, LogOut, ArrowRight, AlertCircle } from 'lucide-react'
import { sanitizeTotpCode, isValidTotpCode } from '@/core/domain/auth/mfaPolicy'
import ArchitecturalTag from '@/components/ui/ArchitecturalTag'

interface TotpChallengeCardProps {
  title?: string
  subtitle?: string
  busy?: boolean
  error?: string | null
  onVerify: (code: string) => Promise<void>
  onCancelOrLogout?: () => void
  cancelLabel?: string
}

export default function TotpChallengeCard({
  title = 'Verificación en 2 pasos',
  subtitle = 'Ingresá el código de 6 dígitos de Contraseñas de Apple o Google Authenticator.',
  busy = false,
  error = null,
  onVerify,
  onCancelOrLogout,
  cancelLabel = 'Cerrar sesión',
}: Readonly<TotpChallengeCardProps>) {
  const [code, setCode] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const displayError = localError || error

  const submitCode = async (candidate: string) => {
    setLocalError(null)
    if (!isValidTotpCode(candidate)) {
      setLocalError('Ingresá los 6 dígitos numéricos de tu app autenticadora.')
      return
    }
    try {
      await onVerify(candidate)
    } catch {
      // El error se muestra a través de la prop `error` del hook padre
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = sanitizeTotpCode(e.target.value)
    setCode(next)
    setLocalError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    await submitCode(code)
  }

  return (
    <div className="w-full max-w-md mx-auto rounded-2xl border border-slate-200/90 dark:border-white/[0.1] bg-white/95 dark:bg-[#090d18]/95 backdrop-blur-xl p-6 sm:p-8 shadow-xl">
      <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <ArchitecturalTag label="MFA · TOTP AAL2" tone="emerald" size="xs" />
        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
      </div>

      <div className="space-y-1.5 mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white">{title}</h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="totp-code-input"
            className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-400"
          >
            Código de 6 dígitos
          </label>
          <div className="relative">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="totp-code-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={handleChange}
              placeholder="000000"
              disabled={busy}
              autoFocus
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-white/[0.04] pl-10 pr-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.42em] text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none tabular-nums"
            />
          </div>
        </div>

        {displayError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{displayError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={busy || code.length !== 6}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 px-4 transition-colors cursor-pointer"
        >
          <span>{busy ? 'Verificando...' : 'Verificar y continuar'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {onCancelOrLogout && (
          <button
            type="button"
            onClick={onCancelOrLogout}
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-transparent hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-600 dark:text-slate-300 text-xs font-medium py-2.5 px-4 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{cancelLabel}</span>
          </button>
        )}
      </form>
    </div>
  )
}
