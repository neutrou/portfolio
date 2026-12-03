import { expect, test } from './fixtures';

const MOBILE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};

for (const locale of ['en', 'fr']) {
  test(`header ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('banner')).toHaveScreenshot(`header-${locale}.png`);
  });

  test.describe('mobile', () => {
    test.use(MOBILE);

    test(`header ${locale}`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByRole('banner')).toHaveScreenshot(`header-${locale}-mobile.png`);
    });
  });
}
