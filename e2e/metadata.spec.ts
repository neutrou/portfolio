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
