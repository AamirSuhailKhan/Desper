import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { readSupabasePublicEnv } from '@/lib/supabase/env'

export const REFERRAL_COOKIE_NAME = 'desper_ref'

const PROTECTED_PATHS = [
  '/dashboard',
  '/inbox',
  '/appointments',
  '/contacts',
  '/pipelines',
  '/broadcasts',
  '/automations',
  '/flows',
  '/agents',
  '/notifications',
  '/playbooks',
  '/settings',
  '/onboarding',
] as const

function isHttpsRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase()
  return forwardedProto === 'https' || request.nextUrl.protocol === 'https:'
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const pathname = request.nextUrl.pathname
  const refParam = request.nextUrl.searchParams.get('ref')?.trim().toUpperCase()
  const pendingRefCode =
    refParam && /^[A-Z0-9_-]{4,32}$/.test(refParam) ? refParam : null
  const applyReferralCookie = (response: NextResponse) => {
    if (!pendingRefCode) return
    response.cookies.set(REFERRAL_COOKIE_NAME, pendingRefCode, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttpsRequest(request),
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })
  }
  applyReferralCookie(supabaseResponse)
  const isUiPreview =
    process.env.NODE_ENV !== 'production' &&
    process.env.NEXT_PUBLIC_UI_PREVIEW === 'true'
  const isProtectedPage = PROTECTED_PATHS.some((path) => pathname.startsWith(path))
  const isProtectedWhatsAppApi =
    pathname.startsWith('/api/whatsapp/') && !pathname.includes('/webhook')

  const env = readSupabasePublicEnv()
  if (!env.configured) {
    console.error('[proxy] Supabase public config unavailable:', {
      reason: env.reason,
      path: pathname,
    })

    if (!isUiPreview && isProtectedPage) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.search = ''
      return NextResponse.redirect(url)
    }

    if (isProtectedWhatsAppApi) {
      return NextResponse.json(
        { error: 'Authentication service not configured' },
        { status: 503 }
      )
    }

    return supabaseResponse
  }

  let user: { id: string } | null = null
  try {
    const supabase = createServerClient(env.url, env.anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
          // Re-apply pending referral cookie after Supabase replaces supabaseResponse.
          applyReferralCookie(supabaseResponse)
        },
      },
    })

    const authResult = await supabase.auth.getUser()
    if (authResult?.error) {
      const status = (authResult.error as { status?: number }).status
      if (typeof status === 'number' && status >= 500) {
        console.error('[proxy] Supabase auth error:', {
          status,
          path: pathname,
        })
      }
    }
    user = authResult?.data?.user ?? null
  } catch (err) {
    console.error('[proxy] Unexpected auth exception:', {
      path: pathname,
      message: err instanceof Error ? err.message : 'Unknown error',
    })
    // Fail closed: never treat an auth exception as an authenticated session.
    user = null
  }

  const withRefreshedCookies = <T extends NextResponse>(response: T): T => {
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie)
    })
    applyReferralCookie(response)
    return response
  }

  if (
    user &&
    (pathname === '/login' ||
      pathname === '/signup' ||
      pathname === '/forgot-password')
  ) {
    const url = request.nextUrl.clone()
    const inviteToken = request.nextUrl.searchParams.get('invite')
    if (
      inviteToken &&
      (pathname === '/login' || pathname === '/signup')
    ) {
      url.pathname = `/join/${encodeURIComponent(inviteToken)}`
      url.search = ''
    } else {
      url.pathname = '/dashboard'
      url.search = ''
    }
    return withRefreshedCookies(NextResponse.redirect(url))
  }

  // Every top-level route under src/app/(dashboard)/ belongs in PROTECTED_PATHS —
  // proxy.test.ts reads that directory and fails on a missing one.
  if (!isUiPreview && !user && isProtectedPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return withRefreshedCookies(NextResponse.redirect(url))
  }

  if (!user && isProtectedWhatsAppApi) {
    return withRefreshedCookies(
      NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    )
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
