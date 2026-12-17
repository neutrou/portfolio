import { type NextRequest, NextResponse } from 'next/server';
import { isLocale, LOCALE_COOKIE } from '@/i18n/config';
import { negotiateLocale } from '@/i18n/negotiate-locale';

/**
 * URLs without a locale (`/`, `/about`…): 307 to the same path under the
 * visitor's locale, keeping the query string. The cookie is only read here;
 * the locale switcher writes it.
 *
 * Unknown URLs under a locale (`/en/nope`): the locale's prerendered 404 page,
 * with a 404 status. A page's own `notFound()` would only send an empty HTML
 * shell and render the 404 once the JavaScript has loaded.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split('/')[1];

  if (isLocale(firstSegment)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${firstSegment}/404`;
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
   * Skipped (must be literals: the matcher is read at build time):
   *   _next/          build assets and image optimization
   *   the localized pages and their share image, so they stay purely static
   *                   (kept in sync with i18n/config and src/app by proxy.test.ts)
   *   a dot outside a locale: public files and metadata (favicon.ico, robots.txt,
   *                   /cv/…pdf); under a locale, `/en/nope.php` is still a 404
   * The 404 page itself (`/en/404`) isn't skipped: it always answers 404.
   */
  matcher: [
    '/((?!_next/|(?:en|fr)(?:/(?:about|kit|opengraph-image|projects))?/?$|(?!(?:en|fr)/).*\\.).*)',
  ],
};
