import { describe, expect, it } from 'vitest'
import {
  evaluateMfaRequirement,
  isAal2Session,
  isMfaAuditAction,
  isValidTotpCode,
  sanitizeTotpCode,
} from './mfaPolicy'

describe('mfaPolicy (TOTP 6-digit domain rules)', () => {
  describe('sanitizeTotpCode', () => {
    it('strips spaces, dashes and letters, capping at 6 digits', () => {
      expect(sanitizeTotpCode('123 456')).toBe('123456')
      expect(sanitizeTotpCode('12-34-56-78')).toBe('123456')
      expect(sanitizeTotpCode('ab12cd34ef')).toBe('1234')
    })
  })

  describe('isValidTotpCode', () => {
    it('accepts strictly 6 numeric digits', () => {
      expect(isValidTotpCode('000000')).toBe(true)
      expect(isValidTotpCode('482910')).toBe(true)
      expect(isValidTotpCode('12345')).toBe(false)
      expect(isValidTotpCode('1234567')).toBe(false)
      expect(isValidTotpCode('12345a')).toBe(false)
      expect(isValidTotpCode('123 456')).toBe(false)
    })
  })

  describe('isAal2Session', () => {
    it('returns true only for aal2', () => {
      expect(isAal2Session('aal2')).toBe(true)
      expect(isAal2Session('aal1')).toBe(false)
      expect(isAal2Session(null)).toBe(false)
      expect(isAal2Session(undefined)).toBe(false)
    })
  })

  describe('evaluateMfaRequirement', () => {
    it('returns verified when currentLevel is aal2', () => {
      expect(
        evaluateMfaRequirement({
          currentLevel: 'aal2',
          nextLevel: 'aal2',
          hasVerifiedTotp: true,
          isAdmin: true,
        })
      ).toBe('verified')
    })

    it('requires verification when user has TOTP enrolled and is at aal1 (Google OAuth or email)', () => {
      expect(
        evaluateMfaRequirement({
          currentLevel: 'aal1',
          nextLevel: 'aal2',
          hasVerifiedTotp: true,
          isAdmin: false,
        })
      ).toBe('needs_verification')

      expect(
        evaluateMfaRequirement({
          currentLevel: 'aal1',
          nextLevel: 'aal2',
          hasVerifiedTotp: false,
          isAdmin: true,
        })
      ).toBe('needs_verification')
    })

    it('requires enrollment for admin without TOTP when enforceForAdmin is true', () => {
      expect(
        evaluateMfaRequirement({
          currentLevel: 'aal1',
          nextLevel: 'aal1',
          hasVerifiedTotp: false,
          isAdmin: true,
          enforceForAdmin: true,
        })
      ).toBe('needs_enrollment')
    })

    it('does not block regular client without TOTP', () => {
      expect(
        evaluateMfaRequirement({
          currentLevel: 'aal1',
          nextLevel: 'aal1',
          hasVerifiedTotp: false,
          isAdmin: false,
        })
      ).toBe('not_required')
    })
  })

  describe('isMfaAuditAction', () => {
    it('accepts only allowlisted MFA audit actions', () => {
      expect(isMfaAuditAction('mfa_totp_enrolled')).toBe(true)
      expect(isMfaAuditAction('mfa_totp_verified')).toBe(true)
      expect(isMfaAuditAction('mfa_totp_failed')).toBe(true)
      expect(isMfaAuditAction('mfa_totp_unenrolled')).toBe(true)
      expect(isMfaAuditAction('drop_table')).toBe(false)
      expect(isMfaAuditAction(null)).toBe(false)
    })
  })
})
