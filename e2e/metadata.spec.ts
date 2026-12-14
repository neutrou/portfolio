import { expect, test } from './fixtures';

const SITE = 'https://valgrant.dev';

const pages = [
  { path: '', title: { en: 'Victor Algranti', fr: 'Victor Algranti' } },
  {
    path: '/projects',
    title: { en: 'Projects · Victor Algranti', fr: 'Projets · Victor Algranti' },
  },
  { path: '/about', title: { en: 'About · Victor Algranti', fr: 'À propos · Victor Algranti' } },
] as const;

test.describe('page metadata', () => {
  test.skip(({ isMobile }) => isMobile, 'Same document on every viewport');

  for (const { path, title } of pages) {
    for (const locale of ['en', 'fr'] as const) {
      test(`/${locale}${path}: title, canonical and hreflang alternates`, async ({ page }) => {
        await page.goto(`/${locale}${path}`);
        await expect(page).toHaveTitle(title[locale]);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          'href',
          `${SITE}/${locale}${path}`,
        );
        const alternates = await page
          .locator('link[rel="alternate"][hreflang]')
          .evaluateAll((links) =>
            links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]),
          );
        expect(alternates).toEqual([
          ['en', `${SITE}/en${path}`],
          ['fr', `${SITE}/fr${path}`],
          ['x-default', `${SITE}/en${path}`],
        ]);
      });
    }
  }

  test('no analytics outside the live site (the script exists only on Vercel)', async ({
    page,
  }) => {
    const insights: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/_vercel/insights')) insights.push(request.url());
    });
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('script[src*="/_vercel/insights"]')).toHaveCount(0);
    expect(insights).toEqual([]);
  });
});

test.describe('icons and web manifest', () => {
  test.skip(({ isMobile }) => isMobile, 'Same document on every viewport');

  for (const path of ['/en', '/fr/about', '/en/nope']) {
    test(`${path}: links the favicon, SVG icon, Apple touch icon and manifest, each served with its type`, async ({
      page,
      request,
    }) => {
      await page.goto(path);
      const links = await page
        .locator(
          'head link[rel="icon"], head link[rel="apple-touch-icon"], head link[rel="manifest"]',
        )
        .evaluateAll((elements) =>
          elements.map((link) => ({
            rel: link.getAttribute('rel'),
            href: link.getAttribute('href') ?? '',
            sizes: link.getAttribute('sizes'),
          })),
        );
      expect(links.map(({ rel, href, sizes }) => [rel, href.split('?')[0], sizes])).toEqual([
        ['manifest', '/manifest.webmanifest', null],
        ['icon', '/favicon.ico', '48x48'],
        ['icon', '/icon.svg', 'any'],
        ['apple-touch-icon', '/apple-icon.png', '180x180'],
      ]);

      const types = await Promise.all(
        links.map(async ({ href }) => {
          const response = await request.get(href);
          expect(response.status(), href).toBe(200);
          expect((await response.body()).length, href).toBeGreaterThan(0);
          return response.headers()['content-type'];
        }),
      );
      expect(types).toEqual([
        'application/manifest+json',
        'image/x-icon',
        'image/svg+xml',
        'image/png',
      ]);
    });
  }

  test('the manifest is valid JSON and its icons are served as PNG', async ({ request }) => {
    const response = await request.get('/manifest.webmanifest');
    expect(response.status()).toBe(200);
    const manifest = await response.json();
    expect(manifest).toMatchObject({
      name: 'Victor Algranti',
      start_url: '/',
      display: 'standalone',
      background_color: '#0a0b10',
      theme_color: '#0a0b10',
    });
    expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual([
      '192x192',
      '512x512',
    ]);
    for (const icon of manifest.icons) {
      const image = await request.get(icon.src);
      expect(image.status(), icon.src).toBe(200);
      expect(image.headers()['content-type'], icon.src).toBe('image/png');
    }
  });
});
