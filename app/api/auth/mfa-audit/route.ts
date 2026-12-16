/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * POST /api/auth/mfa-audit
 * Registra eventos de trazabilidad MFA TOTP en `public.audit_log`
 * (sin almacenar nunca códigos OTP ni secretos TOTP).
 */
import { NextRequest, NextResponse } from 'next/server'
import { isSupabaseAdminConfigured, supabaseAdmin } from '@/lib/supabase/admin'
import { checkRateLimit, clientIp } from '@/lib/server/rateLimit'
import { validateFetchMetadata } from '@/lib/server/requestSecurity'
import { isMfaAuditAction } from '@/core/domain/auth/mfaPolicy'

export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(req: NextRequest) {
  const fetchMeta = validateFetchMetadata(req)
  if (!fetchMeta.allowed && fetchMeta.errorResponse) {
    return fetchMeta.errorResponse
  }

  const ip = clientIp(req)
  try {
    const limit = await checkRateLimit(`mfa-audit:${ip}`, 60, 30)
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: 'Demasiadas solicitudes.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      )
    }
  } catch (err) {
    console.error('[mfa-audit] Rate limiter unavailable:', err)
    return NextResponse.json({ ok: false }, { status: 503 })
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Audit service not configured' },
      { status: 503, headers: { 'Cache-Control': 'private, no-store' } }
    )
  }

  const authHeader = req.headers.get('authorization')
  const token = authHeader?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim()
  if (!token) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const {
    data: { user },
    error: userError,
  } = await supabaseAdmin.auth.getUser(token)

  if (userError || !user) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!isMfaAuditAction(body.action)) {
    return NextResponse.json({ ok: false, error: 'Unsupported MFA audit action' }, { status: 422 })
  }

  const rawFactorId = typeof body.factorId === 'string' ? body.factorId.trim() : null
  const factorId = rawFactorId && UUID_RE.test(rawFactorId) ? rawFactorId : null
  const aal = body.aal === 'aal1' || body.aal === 'aal2' ? body.aal : null
  const context =
    typeof body.context === 'string' ? body.context.slice(0, 64).replace(/[^\w.-]/g, '') : null
  const userAgent = req.headers.get('user-agent')?.slice(0, 255) ?? null

  const { error: insertError } = await supabaseAdmin.from('audit_log').insert({
    tenant_id: null,
    user_id: user.id,
    action: body.action,
    entity: 'auth_mfa_totp',
    entity_id: factorId,
    old_data: null,
    new_data: {
      provider: user.app_metadata?.provider ?? 'unknown',
      aal,
      context,
      recorded_at: new Date().toISOString(),
    },
    ip_address: ip !== 'unknown' ? ip : null,
    user_agent: userAgent,
  })

  if (insertError) {
    console.error('[mfa-audit] Failed to persist audit_log entry:', insertError.message)
    return NextResponse.json(
      { ok: false },
      { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
    )
  }

  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'private, no-store' } })
}
