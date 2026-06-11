import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/jwt'
import { checkAdminRouteAccess } from '@/lib/adminAccess'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('bsmc_auth')?.value

  // Layout handles login when there is no session
  if (!token) return NextResponse.next()

  const user = await verifyToken(token)
  if (!user) {
    const res = NextResponse.next()
    res.cookies.set('bsmc_auth', '', { maxAge: 0, path: '/' })
    return res
  }

  const access = checkAdminRouteAccess(pathname, user.role)
  if (!access.allowed) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin'
    url.searchParams.set('denied', access.label || access.section || 'page')
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
