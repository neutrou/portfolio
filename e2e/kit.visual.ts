import { expect, test } from './fixtures';

test('kit', async ({ page }) => {
  await page.goto('/en/kit');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot('kit.png', { fullPage: true });
});

test.describe('mobile', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });

  test('scan hud', async ({ page }) => {
    await page.goto('/en/kit');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('#scan-hud [aria-hidden="true"]').first()).toHaveScreenshot(
      'scan-hud-mobile.png',
    );
  });

  test('availability', async ({ page }) => {
    await page.goto('/en/kit');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('#availability')).toHaveScreenshot('availability-mobile.png');
  });

  for (const slug of ['kit-both-links', 'kit-live-only', 'kit-no-links']) {
    test(`project card: ${slug}`, async ({ page }) => {
      await page.goto('/en/kit');
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByTestId(slug)).toHaveScreenshot(`project-card-${slug}-mobile.png`);
    });
  }
});
