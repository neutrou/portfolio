import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const MOBILE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};

async function footerShot(page: Page, path: string, name: string) {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('contentinfo')).toHaveScreenshot(name);
}

const PAGES = [
  ['/en/about', 'footer-en'],
  ['/fr/about', 'footer-fr'],
  ['/en/projects', 'footer-projects'],
] as const;

for (const [path, name] of PAGES) {
  test(name, async ({ page }) => footerShot(page, path, `${name}.png`));
}

test('skip link, focused', async ({ page }) => {
  await page.goto('/en');
  await page.evaluate(() => document.fonts.ready);
  await page.keyboard.press('Tab');
  await expect(page.locator('a[href="#main"]')).toHaveCSS('top', '12px');
  await expect(page).toHaveScreenshot('skip-link.png', {
    clip: { x: 0, y: 0, width: 320, height: 80 },
  });
});

test.describe('mobile', () => {
  test.use(MOBILE);
  for (const [path, name] of PAGES) {
    test(name, async ({ page }) => footerShot(page, path, `${name}-mobile.png`));
  }
});
