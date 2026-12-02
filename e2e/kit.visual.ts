import { expect, test } from './fixtures';

test('kit', async ({ page }) => {
  await page.goto('/kit');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot('kit.png', { fullPage: true });
});
