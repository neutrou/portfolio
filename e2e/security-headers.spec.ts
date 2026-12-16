import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const SECURITY_HEADERS = {
  'content-security-policy': [
    "default-src 'self'",
    "img-src 'self' data: blob:",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self' mailto:",
  ].join('; '),
  'strict-transport-security': 'max-age=63072000; includeSubDomains; preload',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), clipboard-write=(self)',
  'cross-origin-opener-policy': 'same-origin',
};

test.describe('response headers', () => {
  test.skip(({ isMobile }) => isMobile, 'Same responses on every viewport');

  for (const [kind, path, status] of [
    ['a page', '/en', 200],
    ['the 404 page', '/en/nope', 404],
    ['a locale redirect', '/about', 307],
    ['a metadata file', '/robots.txt', 200],
    ['the share image', '/en/opengraph-image', 200],
    ['a public file', '/icon-192.png', 200],
  ] as const) {
    test(`${kind} (${path}) has every security header`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(status);
      expect(response.headers()).toMatchObject(SECURITY_HEADERS);
      expect(response.headers()).not.toHaveProperty('x-powered-by');
      expect(response.headers()).not.toHaveProperty('x-robots-tag');
    });
  }
});

function collectCspErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) errors.push(message.text());
  });
  return errors;
}

test.describe('content security policy', () => {
  for (const locale of ['en', 'fr']) {
    for (const path of ['', '/projects', '/about', '/kit', '/nope']) {
      test(`/${locale}${path} loads without a violation`, async ({ page }) => {
        const errors = collectCspErrors(page);
        await page.goto(`/${locale}${path}`);
        await page.waitForLoadState('networkidle');
        expect(errors).toEqual([]);
      });
    }
  }

  test('a script from another site is blocked, and reported in the console', async ({ page }) => {
    const errors = collectCspErrors(page);
    await page.goto('/en');
    const outcome = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://example.com/script.js';
          script.onload = () => resolve('loaded');
          script.onerror = () => resolve('blocked');
          document.head.append(script);
        }),
    );
    expect(outcome).toBe('blocked');
    await expect.poll(() => errors.length).toBeGreaterThan(0);
  });
});
