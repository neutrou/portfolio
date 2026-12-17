import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

/** Set before switching; still there after = no page reload. */
const markDocument = (page: Page) =>
  page.evaluate(() => {
    (window as unknown as { __noReload: boolean }).__noReload = true;
  });
const sameDocument = (page: Page) =>
  page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload === true);

async function localeCookie(page: Page) {
  return (await page.context().cookies()).find((cookie) => cookie.name === 'NEXT_LOCALE');
}

test.describe('desktop: FR / EN links', () => {
  test.skip(({ isMobile }) => isMobile, 'Desktop layout (md and up)');

  test('switches without a reload, keeping path, query, hash and focus', async ({ page }) => {
    await page.goto('/en/about?category=web-app#main');
    await markDocument(page);
    const group = page.getByRole('group', { name: 'Language' });
    await expect(group.getByRole('link')).toHaveText(['FR', 'EN']);
    await expect(group.getByRole('link', { name: 'EN English' })).toHaveAttribute(
      'aria-current',
      'true',
    );

    await group.getByRole('link', { name: 'FR Français' }).focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL('/fr/about?category=web-app#main');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    expect(await sameDocument(page)).toBe(true);
    const frGroup = page.getByRole('group', { name: 'Langue' });
    await expect(frGroup.getByRole('link', { name: 'FR Français' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(frGroup.getByRole('link', { name: 'FR Français' })).toBeFocused();
    expect(await localeCookie(page)).toMatchObject({ value: 'fr', path: '/', sameSite: 'Lax' });

    // The cookie now wins over the browser language for unprefixed URLs.
    await page.goto('/');
    await expect(page).toHaveURL('/fr');
  });

  test('keeps the scroll position on the same content (kit sections are anchors)', async ({
    page,
  }) => {
    await page.goto('/en/kit');
    await page.evaluate(() => {
      document.getElementById('scan-hud')?.scrollIntoView();
      window.scrollBy(0, -120);
    });
    const before = await page.locator('#scan-hud').evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.round(before)).toBe(120);
    await markDocument(page);

    // A click that doesn't scroll the link into view first.
    await page
      .locator('#locale-switcher')
      .getByRole('link', { name: 'FR Français' })
      .evaluate((link: HTMLElement) => link.click());

    await expect(page).toHaveURL('/fr/kit');
    expect(await sameDocument(page)).toBe(true);
    await expect
      .poll(() =>
        page.locator('#scan-hud').evaluate((el) => Math.round(el.getBoundingClientRect().top)),
      )
      .toBe(120);
  });

  test('colors and divider as designed', async ({ page }) => {
    await page.goto('/en');
    const group = page.getByRole('group', { name: 'Language' });
    const fr = group.getByRole('link', { name: 'FR Français' });
    await expect(group.getByRole('link', { name: 'EN English' })).toHaveCSS(
      'color',
      'rgb(232, 230, 227)',
    );
    await expect(fr).toHaveCSS('color', 'rgb(144, 150, 168)');
    await fr.hover();
    await expect(fr).toHaveCSS('color', 'rgb(232, 230, 227)');
    expect((await fr.boundingBox())?.height).toBe(44);
  });
});

test.describe('mobile: globe menu', () => {
  test.skip(({ isMobile }) => !isMobile, 'Mobile layout (below md)');

  const globe = (page: Page, name = 'Language: English') => page.getByRole('button', { name });
  const menu = (page: Page, name = 'Language') => page.getByRole('menu', { name });

  test('opens, moves with arrows, closes with Escape back on the globe', async ({ page }) => {
    await page.goto('/en/about');
    await expect(globe(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(menu(page)).toBeHidden();
    const box = await globe(page).boundingBox();
    expect(box?.height).toBe(48);
    expect(box?.width).toBeGreaterThanOrEqual(44);

    await globe(page).click();
    await expect(globe(page)).toHaveAttribute('aria-expanded', 'true');
    const items = menu(page).getByRole('menuitemradio');
    await expect(items).toHaveText(['FrançaisFR', 'English']);
    await expect(items.nth(1)).toHaveAttribute('aria-checked', 'true');
    await expect(items.nth(1)).toBeFocused();

    // The board's box model: 180px of content + 6px padding + 1px border; 14px corner marks + 2px lines.
    expect((await menu(page).boundingBox())?.width).toBe(194);
    expect((await menu(page).locator('[data-corner]').first().boundingBox())?.width).toBe(16);

    await page.keyboard.press('ArrowDown');
    await expect(items.nth(0)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(globe(page)).toBeFocused();
  });

  test('closes on a tap outside', async ({ page }) => {
    await page.goto('/en/about');
    await globe(page).click();
    await expect(menu(page)).toBeVisible();
    await page.getByRole('main').click();
    await expect(menu(page)).toBeHidden();
  });

  test('picking French switches without a reload, focus back on the globe', async ({ page }) => {
    await page.goto('/en/projects?category=web-app');
    await markDocument(page);
    await globe(page).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL('/fr/projects?category=web-app');
    expect(await sameDocument(page)).toBe(true);
    await expect(globe(page, 'Langue : Français')).toBeFocused();
    await expect(globe(page, 'Langue : Français')).toHaveAttribute('aria-expanded', 'false');
    expect(await localeCookie(page)).toMatchObject({ value: 'fr' });
  });

  test('the menu, open, has no WCAG A/AA violations', async ({ page, makeAxeBuilder }) => {
    await page.goto('/fr');
    await globe(page, 'Langue : Français').click();
    await expect(menu(page, 'Langue')).toBeVisible();
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });

  for (const locale of ['en', 'fr']) {
    for (const width of [320, 360, 390]) {
      test(`/${locale}: the header fits on one line at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${locale}`);
        await page.evaluate(() => document.fonts.ready);
        const header = page.getByRole('banner');
        expect(await header.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
        const linesPerLink = await header.locator('nav > a:visible').evaluateAll((links) =>
          links.map((link) => {
            const text = document.createRange();
            text.selectNodeContents(link);
            return text.getClientRects().length;
          }),
        );
        expect(linesPerLink).toEqual([1, 1, 1]);
      });
    }
  }
});
