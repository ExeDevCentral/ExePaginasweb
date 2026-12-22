/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 */

export const OPEN_COMMAND_PALETTE_EVENT = 'openCommandPalette'
export const CLOSE_MEGA_PANEL_EVENT = 'closeMegaPanel'

let pendingCommandPaletteOpen = false

export function requestOpenCommandPalette(): void {
  pendingCommandPaletteOpen = true
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT))
  }
}

export function consumePendingCommandPaletteOpen(): boolean {
  const shouldOpen = pendingCommandPaletteOpen
  pendingCommandPaletteOpen = false
  return shouldOpen
}

export function requestCloseMegaPanel(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CLOSE_MEGA_PANEL_EVENT))
  }
}
