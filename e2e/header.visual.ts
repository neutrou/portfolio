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

    test(`language menu ${locale}, open`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.evaluate(() => document.fonts.ready);
      await page.getByRole('banner').getByRole('button').click();
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.mouse.move(0, 800);
      await expect(page).toHaveScreenshot(`language-menu-${locale}.png`, {
        clip: { x: 0, y: 0, width: 390, height: 240 },
      });
    });
  });
}
