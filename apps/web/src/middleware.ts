import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATHS = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/auth/callback',
  '/admin-login',
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/'
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get('token')?.value;

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/sign-in';
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // Role-based protection: decode JWT to get role (without verifying — middleware runs on edge)
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    const role = payload?.role;

    if (pathname.startsWith('/recruiter') && role !== 'RECRUITER' && role !== 'ADMIN') {
      const url = req.nextUrl.clone();
      url.pathname = role === 'JOB_SEEKER' ? '/dashboard' : role === 'CAREER_COUNSELOR' ? '/counselor/dashboard' : '/sign-in';
      url.searchParams.set('error', 'recruiter_access_required');
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith('/counselor') && role !== 'CAREER_COUNSELOR' && role !== 'ADMIN') {
      const url = req.nextUrl.clone();
      url.pathname = role === 'JOB_SEEKER' ? '/dashboard' : role === 'RECRUITER' ? '/recruiter/dashboard' : '/sign-in';
      url.searchParams.set('error', 'counselor_access_required');
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith('/admin') && role !== 'ADMIN') {
      const url = req.nextUrl.clone();
      url.pathname = '/sign-in';
      url.searchParams.set('error', 'admin_access_required');
      return NextResponse.redirect(url);
    }
  } catch {
    // JWT decode failed — let auth handle it
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/recruiter/:path*',
    '/counselor/:path*',
    '/admin/:path*',
    '/profile/:path*',
    '/resume/:path*',
    '/messages/:path*',
    '/analytics/:path*',
    '/settings/:path*',
    '/applications/:path*',
    '/interviews/:path*',
    '/offers/:path*',
    '/courses/:path*',
    '/discover/:path*',
  ],
};
