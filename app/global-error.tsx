/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Root App Router error boundary (`global-error.tsx`) for catastrophic layout failures.
 */
'use client'

import { useEffect } from 'react'
import * as Sentry from '@sentry/react'
import { posthogClient, posthogEnabled } from '@/lib/posthog/client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  // guardrail-ok(useEffect): captura de excepciones críticas de layout raíz hacia telemetría
  useEffect(() => {
    console.error('[RootGlobalError]', error)
    Sentry.captureException(error)
    if (posthogEnabled) {
      posthogClient.captureException(error)
    }
  }, [error])

  return (
    <html lang="es">
      <body className="flex min-h-screen items-center justify-center bg-[#080b11] p-6 text-[#f2f2ee] antialiased">
        <main
          role="alert"
          aria-live="assertive"
          className="w-full max-w-md rounded-xl border border-white/15 bg-[#0f172a] p-8 text-center shadow-2xl"
        >
          <p className="font-mono text-xs tracking-wider text-emerald-400 uppercase">
            ExePaginasWeb · Recuperación
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Ocurrió un error inesperado
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            No pudimos cargar la vista principal en este momento. Podés reintentar de forma segura o
            volver al inicio.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              Reintentar
            </button>
            <a
              href="/"
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 px-5 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              Ir al inicio
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
