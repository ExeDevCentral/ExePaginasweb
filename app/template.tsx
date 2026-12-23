/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Transición suave entre rutas en Next.js App Router (React 19.3 ViewTransition).
 */
import { ViewTransition, type ReactNode } from 'react'

export default function RootTemplate({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div className="min-h-screen">{children}</div>
    </ViewTransition>
  )
}
