import { type NextRequest, NextResponse } from 'next/server';
import { isLocale, LOCALE_COOKIE } from '@/i18n/config';
import { negotiateLocale } from '@/i18n/negotiate-locale';

/**
 * Locale negotiation for URLs without a locale (`/`, `/about`…): 307 to the
 * same path under the visitor's locale, keeping the query string. The cookie
 * is only read here; the locale switcher writes it.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // The matcher already skips /en… and /fr…; this keeps the proxy safe on its own.
  const first = pathname.split('/')[1];
  if (isLocale(first)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${first}/zz404`;
    return NextResponse.rewrite(url, { status: 404 });
  }

  const locale = negotiateLocale({
    localeCookie: request.cookies.get(LOCALE_COOKIE)?.value,
    acceptLanguageHeader: request.headers.get('accept-language'),
  });

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  const response = NextResponse.redirect(url, 307);
  // The target depends on these request headers: no shared cache may reuse
  // one visitor's redirect for another.
  response.headers.set('Vary', 'Cookie, Accept-Language');
  return response;
}

export const config = {
  /*
   * Runs only where a locale is missing. Skipped (must be literals: the
   * matcher is read at build time):
   *   _next/          build assets and image optimization
   *   en, fr          already localized, so pages stay purely static
   *                   (kept in sync with i18n/config by proxy.test.ts)
   *   anything with a dot: public files and metadata (favicon.ico, robots.txt…)
   */
  matcher: ['/((?!_next/|(?:en|fr)(?:/(?:projects|about|kit|zz404))?/?$|.*\\.).*)'],
};
