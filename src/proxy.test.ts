// @vitest-environment node
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  getRedirectUrl,
  getRewrittenUrl,
  unstable_doesMiddlewareMatch,
} from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { locales } from '@/i18n/config';
import { config, proxy } from './proxy';

const ORIGIN = 'https://valgrant.dev';

const runsOn = (url: string) => unstable_doesMiddlewareMatch({ config, url });

function request(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(`${ORIGIN}${path}`, { headers });
}

describe('proxy matcher', () => {
  it.each(['/', '/about', '/projects', '/projects/x', '/de', '/EN', '/english', '/kit'])(
    'runs on %s (no locale)',
    (url) => {
      expect(runsOn(url)).toBe(true);
    },
  );

  it.each([
    '/en/nope',
    '/fr/a/b',
    '/en/about/x',
    '/en/abouts',
    '/en/404',
    '/en/wp-login.php',
    '/fr/nope.txt',
  ])('runs on %s (an unknown localized path)', (url) => {
    expect(runsOn(url)).toBe(true);
  });

  it.each([
    ...locales.flatMap((locale) => [
      `/${locale}`,
      `/${locale}/`,
      `/${locale}/about`,
      `/${locale}/projects`,
      `/${locale}/kit`,
    ]),
    '/en/projects/',
    '/_next/static/chunks/main.js',
    '/_next/static/media/font.woff2',
    '/_next/image',
    '/favicon.ico',
    '/icon.svg',
    '/apple-icon.png',
    '/robots.txt',
    '/sitemap.xml',
    '/manifest.webmanifest',
    '/cv/victor-algranti-cv-en.pdf',
  ])('skips %s', (url) => {
    expect(runsOn(url)).toBe(false);
  });

  it('skips exactly the locales of i18n/config (the matcher has to repeat them)', () => {
    const skipped = (config.matcher[0] ?? '').match(/\(\?:([a-z|]+)\)/)?.[1]?.split('|');
    expect(skipped).toEqual([...locales]);
  });

  it('skips exactly the routes under src/app/[locale] (the matcher has to repeat them)', () => {
    // Files that don't add a URL of their own; any other file (opengraph-image.tsx…) does.
    const conventions = /^(page|layout|not-found|loading|error|template|default)\.tsx$/;
    const segments = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        if (entry.isDirectory()) {
          return entry.name.startsWith('(') ? segments(join(dir, entry.name)) : [entry.name];
        }
        return conventions.test(entry.name) ? [] : [entry.name.replace(/\.\w+$/, '')];
      });
    const routes = segments(join(import.meta.dirname, 'app/[locale]')).filter(
      (segment) => segment !== '404',
    );
    const skipped = (config.matcher[0] ?? '').match(/\/\(\?:([a-z|-]+)\)/)?.[1]?.split('|');
    expect(skipped).toEqual(routes.sort());
  });
});

describe('proxy', () => {
  it('sends / to the negotiated locale with a 307', () => {
    const response = proxy(request('/', { 'accept-language': 'fr-FR,fr;q=0.9,en;q=0.8' }));
    expect(response.status).toBe(307);
    expect(getRedirectUrl(response)).toBe(`${ORIGIN}/fr`);
  });

  it('defaults to English', () => {
    expect(getRedirectUrl(proxy(request('/')))).toBe(`${ORIGIN}/en`);
  });

  it('keeps the path and the query string', () => {
    const response = proxy(request('/projects?category=web-app'));
    expect(getRedirectUrl(response)).toBe(`${ORIGIN}/en/projects?category=web-app`);
  });

  it('prefers the NEXT_LOCALE cookie over Accept-Language', () => {
    const response = proxy(
      request('/about', { cookie: 'NEXT_LOCALE=fr', 'accept-language': 'en-US,en' }),
    );
    expect(getRedirectUrl(response)).toBe(`${ORIGIN}/fr/about`);
  });

  it('marks the redirect as depending on the cookie and the language', () => {
    expect(proxy(request('/')).headers.get('vary')).toBe('Cookie, Accept-Language');
  });

  it.each([
    ['/en/nope', `${ORIGIN}/en/404`],
    ['/fr/a/b', `${ORIGIN}/fr/404`],
    ['/en/404', `${ORIGIN}/en/404`],
  ])('shows the localized 404 page on %s, with a 404 status', (path, target) => {
    const response = proxy(request(path));
    expect(response.status).toBe(404);
    expect(getRewrittenUrl(response)).toBe(target);
    expect(getRedirectUrl(response)).toBeNull();
  });
});
