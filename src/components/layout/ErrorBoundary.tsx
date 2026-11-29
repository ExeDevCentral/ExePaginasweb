/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { toast } from 'sonner'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
    toast.error('Error inesperado', {
      description: 'Ocurrió un error al renderizar esta vista. Podés reintentar.',
      duration: 5000,
    })
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  public render() {
    if (this.state.hasError) {
      const isDev = process.env.NODE_ENV === 'development'
      return (
        <div
          role="alert"
          aria-live="assertive"
          className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-xl">
            <p className="font-mono text-xs tracking-wider text-emerald-500 uppercase">
              ExePaginasWeb · Recuperación
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">Algo salió mal</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Ocurrió un error inesperado al cargar esta sección.
            </p>
            {isDev && this.state.error ? (
              <pre className="mt-4 max-h-40 overflow-auto rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-start font-mono text-xs whitespace-pre-wrap text-destructive">
                {this.state.error.message}
              </pre>
            ) : null}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                Reintentar
              </button>
              <a
                href="/"
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-border px-5 py-2 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                Volver al inicio
              </a>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
