import type { Page } from '@playwright/test';
import { expect, serveNoScratchProjects, test } from './fixtures';

const MOBILE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};

// Off-screen screenshots load lazily: a full-page capture would miss them.
const loadImages = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      [...document.images].map((image) => {
        image.loading = 'eager';
        return image.decode();
      }),
    ),
  );

for (const locale of ['en', 'fr']) {
  for (const index of [0, 1]) {
    test(`projects ${locale}, project ${index + 1} selected`, async ({ page }) => {
      await page.goto(`/${locale}/projects`);
      await page.evaluate(() => document.fonts.ready);
      if (index) await page.getByRole('tab').nth(index).click();
      await page.mouse.move(0, 0);
      await expect(page).toHaveScreenshot(`projects-${locale}-${index + 1}.png`);
    });
  }

  test(`projects ${locale}, cards (1040px)`, async ({ page }) => {
    await page.setViewportSize({ width: 1040, height: 900 });
    await page.goto(`/${locale}/projects`);
    await page.evaluate(() => document.fonts.ready);
    await loadImages(page);
    await expect(page).toHaveScreenshot(`projects-${locale}-cards.png`, { fullPage: true });
  });

  test(`projects ${locale}, nothing matching the filter`, async ({ page }) => {
    await serveNoScratchProjects(page);
    await page.goto(`/${locale}/projects?context=scratch`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`projects-${locale}-empty.png`);
  });

  test.describe('mobile', () => {
    test.use(MOBILE);

    test(`projects ${locale}, nothing matching the filter`, async ({ page }) => {
      await serveNoScratchProjects(page);
      await page.goto(`/${locale}/projects?context=scratch`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`projects-${locale}-empty-mobile.png`, {
        fullPage: true,
      });
    });

    test(`projects ${locale}`, async ({ page }) => {
      await page.goto(`/${locale}/projects`);
      await page.evaluate(() => document.fonts.ready);
      await loadImages(page);
      await expect(page).toHaveScreenshot(`projects-${locale}-mobile.png`, { fullPage: true });
    });
  });
}
