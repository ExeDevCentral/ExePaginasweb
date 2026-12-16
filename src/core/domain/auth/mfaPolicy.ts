/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * Política pura de dominio para verificación en 2 pasos (MFA TOTP — RFC 6238).
 * Capa de dominio pura: sin imports de React, Next.js ni Supabase.
 */

export type AuthenticatorAssuranceLevel = 'aal1' | 'aal2' | null

export type MfaRequirementState =
  'not_required' | 'needs_enrollment' | 'needs_verification' | 'verified'

export interface EvaluateMfaInput {
  currentLevel: AuthenticatorAssuranceLevel
  nextLevel: AuthenticatorAssuranceLevel
  hasVerifiedTotp: boolean
  isAdmin: boolean
  enforceForAdmin?: boolean
}

export const TOTP_CODE_LENGTH = 6

export const MFA_AUDIT_ACTIONS = [
  'mfa_totp_enroll_started',
  'mfa_totp_enroll_cancelled',
  'mfa_totp_enrolled',
  'mfa_totp_verified',
  'mfa_totp_failed',
  'mfa_totp_unenrolled',
] as const

export type MfaAuditAction = (typeof MFA_AUDIT_ACTIONS)[number]

export function isMfaAuditAction(value: unknown): value is MfaAuditAction {
  return typeof value === 'string' && (MFA_AUDIT_ACTIONS as readonly string[]).includes(value)
}

/**
 * Normaliza la entrada del usuario dejando únicamente hasta 6 dígitos numéricos.
 */
export function sanitizeTotpCode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, TOTP_CODE_LENGTH)
}

/**
 * Valida que el código TOTP tenga exactamente 6 dígitos numéricos.
 */
export function isValidTotpCode(code: string): boolean {
  return /^\d{6}$/.test(code)
}

/**
 * Determina si la sesión actual alcanzó nivel de aseguramiento AAL2 (2FA verificado).
 */
export function isAal2Session(level: string | null | undefined): boolean {
  return level === 'aal2'
}

/**
 * Evalúa el estado requerido de MFA TOTP para una sesión autenticada (Google OAuth o Email/Password).
 *
 * Reglas:
 * 1. Si el usuario ya tiene un factor TOTP verificado y su sesión está en AAL1 (nextLevel === 'aal2'),
 *    siempre debe completar el desafío de 6 dígitos ('needs_verification').
 * 2. Si la sesión ya está en AAL2, el acceso está verificado ('verified').
 * 3. Si es administrador, `enforceForAdmin` está activo y todavía no enroló TOTP,
 *    debe activar su app autenticadora ('needs_enrollment').
 * 4. En cualquier otro caso, no se bloquea ('not_required').
 */
export function evaluateMfaRequirement({
  currentLevel,
  nextLevel,
  hasVerifiedTotp,
  isAdmin,
  enforceForAdmin = true,
}: EvaluateMfaInput): MfaRequirementState {
  if (isAal2Session(currentLevel)) {
    return 'verified'
  }

  if (hasVerifiedTotp || nextLevel === 'aal2') {
    return 'needs_verification'
  }

  if (isAdmin && enforceForAdmin) {
    return 'needs_enrollment'
  }

  return 'not_required'
}
