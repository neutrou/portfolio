// @vitest-environment node
import { getRedirectUrl, unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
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
    ...locales.flatMap((locale) => [`/${locale}`, `/${locale}/`, `/${locale}/about`]),
    '/en/kit',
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

  it('lets already-localized paths through', () => {
    const response = proxy(request('/fr/about'));
    expect(getRedirectUrl(response)).toBeNull();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });
});
