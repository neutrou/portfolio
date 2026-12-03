import { expect, test } from './fixtures';

/** One request, redirects not followed. */
async function head(
  request: import('@playwright/test').APIRequestContext,
  path: string,
  headers: Record<string, string> = {},
) {
  const response = await request.get(path, { headers, maxRedirects: 0 });
  return { status: response.status(), location: response.headers()['location'] };
}

test.describe('unprefixed URLs redirect (307) to a locale', () => {
  test('/ with a French browser → /fr', async ({ request }) => {
    expect(await head(request, '/', { 'accept-language': 'fr-FR,fr;q=0.9,en;q=0.8' })).toEqual({
      status: 307,
      location: '/fr',
    });
  });

  test('/about with an unsupported language → /en/about', async ({ request }) => {
    expect(await head(request, '/about', { 'accept-language': 'de-DE,de;q=0.9' })).toEqual({
      status: 307,
      location: '/en/about',
    });
  });

  test('the NEXT_LOCALE cookie wins over Accept-Language', async ({ request }) => {
    expect(
      await head(request, '/', { 'accept-language': 'en-US,en', cookie: 'NEXT_LOCALE=fr' }),
    ).toEqual({ status: 307, location: '/fr' });
  });

  test('the query string is kept', async ({ request }) => {
    expect(await head(request, '/projects?category=web-app', { 'accept-language': 'en' })).toEqual({
      status: 307,
      location: '/en/projects?category=web-app',
    });
  });
});

test.describe('in a browser', () => {
  test.use({ locale: 'fr-FR' });

  test('opening / lands on the French home', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/fr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });
});

test.describe('left alone', () => {
  test('localized pages are served directly', async ({ request }) => {
    for (const path of ['/en', '/fr', '/en/kit']) {
      expect((await head(request, path, { 'accept-language': 'fr' })).status, path).toBe(200);
    }
  });

  test('assets: public files and build output', async ({ page, request }) => {
    expect((await head(request, '/favicon.ico')).status).toBe(200);
    // Not created yet, but must 404 rather than redirect to /en/robots.txt.
    expect((await head(request, '/robots.txt')).status).toBe(404);

    await page.goto('/en');
    const assets = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((entry) => new URL(entry.name).pathname)
        .filter((path) => path.startsWith('/_next/')),
    );
    expect(assets.length).toBeGreaterThan(0);
    for (const path of assets) {
      expect((await head(request, path)).status, path).toBe(200);
    }
  });
});
