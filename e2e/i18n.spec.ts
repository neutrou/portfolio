import { expect, test } from './fixtures';

const PAGES = ['', '/kit'];

for (const locale of ['en', 'fr']) {
  for (const path of PAGES) {
    test(`/${locale}${path} is prebuilt with <html lang="${locale}">`, async ({ page }) => {
      const response = await page.goto(`/${locale}${path}`);
      expect(response?.status()).toBe(200);
      // Served from the build output, not rendered on request.
      expect(response?.headers()['x-nextjs-prerender']).toBeTruthy();
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
    });
  }
}

test('a first segment that is not a locale is a 404', async ({ request }) => {
  for (const path of ['/de', '/EN', '/en-US/kit']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
  }
});
