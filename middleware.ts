import { NextRequest, NextResponse } from 'next/server';
import { defaultLocale, isSupportedLocale } from '@/lib/i18n';
import {
  AMBASSADOR_ACCESS_COOKIE,
  AMBASSADOR_DASHBOARD_PATH,
  AMBASSADOR_LOGIN_PATH,
  AMBASSADOR_REFRESH_COOKIE,
} from '@/lib/ambassador-cookies';

const PUBLIC_FILE = /\.(.*)$/;
/** Unlisted pages outside the language routes: open to anyone with the link, never indexed. */
const UNLISTED_PATHS = ['/back-freshman', '/founding-supporters'];
const isUnlisted = (pathname: string) =>
  UNLISTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/favicon.ico') ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  // The supporter pages (joinfreshman.com/back-freshman and
  // /founding-supporters): public to anyone with the link, but never indexed,
  // and never in the sitemap or nav.
  if (isUnlisted(pathname)) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  }

  // The ambassador dashboard lives outside the language routes
  // (joinfreshman.com/ambassador-dashboard). Signed-out visitors go to its
  // sign-in; this only checks a cookie exists, the API decides the rest.
  if (pathname === AMBASSADOR_DASHBOARD_PATH || pathname.startsWith(`${AMBASSADOR_DASHBOARD_PATH}/`)) {
    const signedIn =
      Boolean(request.cookies.get(AMBASSADOR_ACCESS_COOKIE)?.value) ||
      Boolean(request.cookies.get(AMBASSADOR_REFRESH_COOKIE)?.value);
    const onLogin = pathname === AMBASSADOR_LOGIN_PATH;
    if (!signedIn && !onLogin) return NextResponse.redirect(new URL(AMBASSADOR_LOGIN_PATH, request.url));
    if (signedIn && onLogin) return NextResponse.redirect(new URL(AMBASSADOR_DASHBOARD_PATH, request.url));
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0] ?? '';

  // /en/back-freshman (a language prefix added by hand or by habit): these
  // pages have no language routes, so drop the prefix and keep the query.
  if (isSupportedLocale(firstSegment) && isUnlisted(`/${segments.slice(1).join('/')}`)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${segments.slice(1).join('/')}`;
    return NextResponse.redirect(url);
  }

  if (isSupportedLocale(firstSegment)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-locale', firstSegment);
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.headers.set('x-locale', firstSegment);
    return response;
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
