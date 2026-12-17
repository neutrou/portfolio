import { expect, test } from './fixtures';

const MOBILE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};

for (const locale of ['en', 'fr']) {
  test(`home ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`home-${locale}.png`, { fullPage: true });
  });

  test.describe('mobile', () => {
    test.use(MOBILE);

    test(`home ${locale}`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`home-${locale}-mobile.png`, { fullPage: true });
    });
  });
}
