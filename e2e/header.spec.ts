import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const ACCENT = 'rgb(245, 229, 10)';
const FG = 'rgb(232, 230, 227)';
const FG_SUBTLE = 'rgb(144, 150, 168)';

const banner = (page: Page) => page.getByRole('banner');

/**
 * The pixel a CSS color paints, as [r, g, b, a] (0-255). Tailwind writes alpha
 * colors as color-mix(in oklab, …), which the browser reports in oklab; this
 * compares what is actually drawn.
 */
function painted(page: Page, color: string) {
  return page.evaluate((css) => {
    const context = document.createElement('canvas').getContext('2d');
    if (!context) throw new Error('no 2d canvas');
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
    return Array.from(context.getImageData(0, 0, 1, 1).data);
  }, color);
}
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' });
/** The current page link (the language links have their own aria-current). */
const currentPage = (page: Page) => nav(page).locator('[aria-current="page"]');

test('navigates between pages, keeping aria-current on the right link', async ({ page }) => {
  await page.goto('/en');
  const current = nav(page).locator('[aria-current="page"]');
  await expect(current).toHaveText('Home');

  await nav(page).getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL('/en/projects');
  await expect(current).toHaveText('Projects');

  await nav(page).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/en/about');
  await expect(current).toHaveText('About');
  await expect(currentPage(page)).toHaveCount(1);

  await banner(page).getByRole('link').first().click();
  await expect(page).toHaveURL('/en');
  await expect(current).toHaveText('Home');
});

test('stays in French on /fr pages', async ({ page }) => {
  await page.goto('/fr/about');
  await expect(nav(page)).toHaveCount(0); // labelled "Principale" in French
  const frNav = page.getByRole('navigation', { name: 'Principale' });
  await expect(frNav.locator(':scope > a')).toHaveText(['Accueil', 'Projets', 'À propos']);
  await expect(frNav.locator('[aria-current="page"]')).toHaveText('À propos');
  await frNav.getByRole('link', { name: 'Projets' }).click();
  await expect(page).toHaveURL('/fr/projects');
});

test('logo: named by the site name on desktop, "Home" on mobile', async ({ page, isMobile }) => {
  await page.goto('/en/about');
  const logo = banner(page).getByRole('link').first();
  await expect(logo).toHaveAttribute('href', '/en');
  await expect(logo).toHaveAccessibleName(isMobile ? 'Home' : 'Victor Algranti');
  const mark = await logo.locator('svg').boundingBox();
  expect([mark?.width, mark?.height]).toEqual(isMobile ? [32, 32] : [36, 36]);
  // The logo keeps its color on hover (the design styles it inline).
  await logo.hover();
  await expect(logo).toHaveCSS('color', FG);
});

test('sticky, translucent and blurred, as on the boards', async ({ page, isMobile }) => {
  await page.goto('/en');
  const header = banner(page);
  await expect(header).toHaveCSS('position', 'sticky');
  await expect(header).toHaveCSS('backdrop-filter', 'blur(10px)');
  // The boards: rgba(10,11,16,.92) on mobile, .88 on desktop.
  const background = await header.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await painted(page, background)).toEqual(
    await painted(page, `rgba(10, 11, 16, ${isMobile ? 0.92 : 0.88})`),
  );
  await expect(header).toHaveCSS('border-bottom', '1px solid rgb(30, 33, 48)');

  // Still pinned to the top after scrolling a long page.
  await page.evaluate(() => {
    const filler = document.createElement('div');
    filler.style.height = '3000px';
    document.body.append(filler);
    window.scrollTo(0, 2000);
  });
  await expect.poll(async () => (await header.boundingBox())?.y).toBe(0);
});

test('link colors: current is accent, others subtle; hover → fg on desktop only', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en');
  const home = nav(page).getByRole('link', { name: 'Home' });
  const projects = nav(page).getByRole('link', { name: 'Projects' });
  await expect(home).toHaveCSS('color', ACCENT);
  await expect(projects).toHaveCSS('color', FG_SUBTLE);

  await projects.hover();
  await expect(projects).toHaveCSS('color', isMobile ? FG_SUBTLE : FG);
  await home.hover();
  await expect(home).toHaveCSS('color', ACCENT);
});

test.describe('touch targets', () => {
  test.skip(({ isMobile }) => !isMobile, 'The desktop board sizes links to their text');

  test('48px nav links and a 44px logo on mobile', async ({ page }) => {
    await page.goto('/en');
    for (const link of await nav(page).getByRole('link').all()) {
      expect((await link.boundingBox())?.height).toBe(48);
    }
    expect((await banner(page).getByRole('link').first().boundingBox())?.height).toBe(44);
  });
});

for (const locale of ['en', 'fr']) {
  test(`/${locale}: the header fits on one line`, async ({ page }) => {
    await page.goto(`/${locale}`);
    // Items are vertically centered and of different heights: compare centers.
    const centers = await banner(page)
      .getByRole('link')
      .evaluateAll((links) =>
        links.map((link) => {
          const { top, height } = link.getBoundingClientRect();
          return Math.round(top + height / 2);
        }),
      );
    expect(new Set(centers).size, 'every link on the same row').toBe(1);
    const overflow = await banner(page).evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBe(0);
  });
}

for (const path of ['/en', '/en/projects', '/en/about', '/fr', '/fr/projects', '/fr/about']) {
  test(`${path} has no WCAG A/AA violations`, async ({ page, makeAxeBuilder }) => {
    await page.goto(path);
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });
}
