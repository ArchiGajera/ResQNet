import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that require authentication
const PROTECTED = ['/dashboard', '/ai-chat', '/map', '/sos', '/prediction', '/volunteers', '/command-center']
// Routes only for unauthenticated users
const AUTH_ROUTES = ['/auth/login', '/auth/signup']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check for Firebase auth cookie (set client-side — Next.js middleware
  // can't read Firebase tokens directly, so we use a simple cookie flag)
  const isLoggedIn = request.cookies.has('resqnet_auth') ||
                     request.cookies.has('__session')

  const isProtected = PROTECTED.some(p => pathname.startsWith(p))
  const isAuthRoute  = AUTH_ROUTES.some(p => pathname.startsWith(p))

  // Redirect logged-out users away from protected routes
  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }
  // Redirect logged-in users away from auth pages
  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/ai-chat/:path*',
    '/map/:path*',
    '/sos/:path*',
    '/prediction/:path*',
    '/volunteers/:path*',
    '/command-center/:path*',
    '/auth/:path*',
  ],
}
