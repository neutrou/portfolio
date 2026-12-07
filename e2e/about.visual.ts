import { expect, test } from './fixtures';

const MOBILE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};

// The ScanHud shows Luxembourg's offset from UTC: a winter date keeps it "UTC+1".
const WINTER = new Date('2026-12-07T12:00:00Z');

for (const locale of ['en', 'fr']) {
  test(`about ${locale}`, async ({ page }) => {
    await page.clock.setFixedTime(WINTER);
    await page.goto(`/${locale}/about`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`about-${locale}.png`, { fullPage: true });
  });

  test.describe('mobile', () => {
    test.use(MOBILE);

    test(`about ${locale}`, async ({ page }) => {
      await page.clock.setFixedTime(WINTER);
      await page.goto(`/${locale}/about`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`about-${locale}-mobile.png`, { fullPage: true });
    });
  });
}
