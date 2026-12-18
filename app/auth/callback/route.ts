/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import { type EmailOtpType } from '@supabase/supabase-js'
import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { sanitizeInternalPath } from '@/core/auth/siteUrl'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const code = searchParams.get('code')
  const rawErrorParam = searchParams.get('error_description') || searchParams.get('error')
  const errorParam = rawErrorParam
    ? rawErrorParam
        .replace(/[\r\n\0]+/g, ' ')
        .trim()
        .slice(0, 200)
    : null
  const next = sanitizeInternalPath(searchParams.get('next'))

  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL
  const origin = (() => {
    if (!configuredOrigin) return request.nextUrl.origin
    try {
      const normalized = configuredOrigin.startsWith('http')
        ? configuredOrigin
        : `https://${configuredOrigin}`
      return new URL(normalized).origin
    } catch {
      return request.nextUrl.origin
    }
  })()

  const isRecovery = type === 'recovery'
  const targetUrl = isRecovery ? `${origin}/login?mode=update-password` : `${origin}${next}`

  if (errorParam) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorParam)}`)
  }

  // Creamos el objeto de respuesta de redirección para adjuntarle los Set-Cookie
  const response = NextResponse.redirect(targetUrl)

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL

  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    null

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { error: 'Supabase authentication is not configured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    )
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set({ name, value, ...options })
          response.cookies.set(name, value, options as CookieOptions)
        })
      },
    },
  })

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      // Si el usuario (ej. Google OAuth) tiene TOTP activo y está en AAL1, redirigir al paso de 6 dígitos
      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (!isRecovery && aalData?.currentLevel === 'aal1' && aalData?.nextLevel === 'aal2') {
        const mfaRedirect = NextResponse.redirect(
          `${origin}/login?mode=mfa&redirectTo=${encodeURIComponent(next)}`
        )
        response.cookies.getAll().forEach((cookie) => mfaRedirect.cookies.set(cookie))
        return mfaRedirect
      }
      return response
    }
    const errMsg = error.message || 'Error al autenticar código'
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errMsg)}`)
  }

  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash, type })
    if (!error) {
      return response
    }
    const errMsg = error.message || 'Error al confirmar correo'
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errMsg)}`)
  }

  return NextResponse.redirect(`${origin}/login?error=auth-code-error`)
}
