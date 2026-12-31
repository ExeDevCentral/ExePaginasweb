import type { TFunction } from 'i18next'

/**
 * Typed bridge for dynamic/template i18n keys.
 * Centraliza el cast inevitable cuando la key se construye en runtime.
 */
export function ti(
  t: TFunction,
  key: string,
  optionsOrDefault?: Record<string, unknown> | string
): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dynamic key bridge
  const args: any[] = [key]
  if (optionsOrDefault !== undefined) args.push(optionsOrDefault)
  const val = (t as any)(...args)
  return typeof val === 'string' ? val : String(val ?? key)
}

/** Campos traducibles de una card del portafolio. */
export type PortfolioItemField =
  | 'statusLabel'
  | 'categoryLabel'
  | 'client'
  | 'title'
  | 'description'
  | `metric_${number}_label`
  | `metric_${number}_value`
  | `highlight_${number}`
  | `tag_${number}`
  | 'demo_summary'
  | `demo_metric_${number}`

/**
 * Resuelve texto de una card del portafolio en el locale activo,
 * con fallback al canon español del objeto Project.
 * Centraliza la convención `portfolio.items.<id>.<field>` para desktop y móvil.
 */
export function portfolioItemText(
  t: TFunction,
  projectId: string,
  field: PortfolioItemField,
  fallback: string
): string {
  return ti(t, `portfolio.items.${projectId}.${field}`, fallback)
}
