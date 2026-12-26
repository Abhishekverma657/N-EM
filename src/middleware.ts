import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME, verifySessionToken } from '@/lib/auth';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const user = token ? await verifySessionToken(token) : null;

  if (pathname.startsWith('/admin')) {
    if (!user) {
      const loginUrl = new URL('/login/admin', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/vendor', req.url));
    }
  }

  if (pathname.startsWith('/vendor')) {
    if (!user) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== 'VENDOR') {
      return NextResponse.redirect(new URL('/admin', req.url));
    }
  }

  if ((pathname === '/login' || pathname === '/login/admin' || pathname === '/register') && user) {
    return NextResponse.redirect(new URL(user.role === 'ADMIN' ? '/admin' : '/vendor', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/vendor/:path*', '/login', '/login/admin', '/register'],
};
