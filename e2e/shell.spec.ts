import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const FG = 'rgb(232, 230, 227)';
const FG_SUBTLE = 'rgb(144, 150, 168)';

const skipLink = (page: Page) => page.locator('a[href="#main"]').first();
const footer = (page: Page) => page.getByRole('contentinfo');

test.describe('skip link', () => {
  for (const [path, label] of [
    ['/en', 'Skip to content'],
    ['/en/projects', 'Skip to content'],
    ['/en/about', 'Skip to content'],
    ['/en/kit', 'Skip to content'],
    ['/fr', 'Aller au contenu'],
    ['/fr/about', 'Aller au contenu'],
  ] as const) {
    test(`${path}: first tab stop, moves focus to #main`, async ({ page }) => {
      await page.goto(path);
      await page.keyboard.press('Tab');
      const link = page.getByRole('link', { name: label });
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();

      await page.keyboard.press('Enter');
      await expect(page.locator('main#main')).toBeFocused();
      await expect(page).toHaveURL(new RegExp(`${path}#main$`));

      // The next Tab continues from <main>, not from the top of the page.
      await page.keyboard.press('Tab');
      await expect(link).not.toBeFocused();
    });
  }

  test('hidden above the viewport until focused, then styled as designed', async ({ page }) => {
    await page.goto('/en');
    const link = skipLink(page);
    await expect(link).toHaveCSS('top', '-64px');
    await expect(link).not.toBeInViewport();

    await page.keyboard.press('Tab');
    await expect(link).toHaveCSS('top', '12px');
    await expect(link).toHaveCSS('left', '12px');
    await expect(link).toHaveCSS('background-color', 'rgb(245, 229, 10)');
    await expect(link).toHaveCSS('color', 'rgb(10, 11, 16)');
    await expect(link).toHaveCSS('outline', '2px solid rgb(45, 226, 230)');
    await expect(link).toHaveCSS('outline-offset', '2px');
    expect((await link.boundingBox())?.height).toBe(44);
  });

  test('slides in, except with reduced motion', async ({ page }) => {
    await page.goto('/en');
    await expect(skipLink(page)).toHaveCSS('transition-duration', '0.15s');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(skipLink(page)).toHaveCSS('transition-property', 'none');
  });
});

test.describe('footer', () => {
  test('About has a top border; Home and Projects have none', async ({ page }) => {
    await page.goto('/en/about');
    await expect(footer(page)).toHaveCSS('border-top', '1px solid rgb(30, 33, 48)');
    for (const path of ['/en', '/en/projects']) {
      await page.goto(path);
      await expect(footer(page), path).toHaveCSS('border-top-width', '0px');
    }
  });

  test('links: localized email, subtle; hover → fg on desktop only', async ({ page, isMobile }) => {
    await page.goto('/fr/about');
    const links = footer(page).getByRole('link');
    await expect(links).toHaveText(['GitHub', 'LinkedIn', 'E-mail']);
    await expect(footer(page)).toContainText('© 2026 Victor Algranti');
    const github = links.first();
    await expect(github).toHaveCSS('color', FG_SUBTLE);
    await github.hover();
    await expect(github).toHaveCSS('color', isMobile ? FG_SUBTLE : FG);
  });

  test('layout: links above the copyright on mobile, beside it on desktop', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/en/about');
    const copyright = (await footer(page).getByText('© 2026').boundingBox()) ?? undefined;
    const links = await footer(page).getByRole('link').all();
    const first = (await links[0]?.boundingBox()) ?? undefined;
    if (!copyright || !first) throw new Error('footer not rendered');
    if (isMobile) {
      expect(first.y + first.height).toBeLessThanOrEqual(copyright.y);
      for (const link of links) expect((await link.boundingBox())?.height).toBe(44);
    } else {
      expect(copyright.x + copyright.width).toBeLessThan(first.x);
      expect(Math.round(first.y + first.height / 2)).toBe(
        Math.round(copyright.y + copyright.height / 2),
      );
    }
  });

  test('the same height and padding on every page', async ({ page, isMobile }) => {
    const boxes = [];
    for (const path of ['/en', '/en/projects', '/en/about', '/en/nope']) {
      await page.goto(path);
      boxes.push(
        await footer(page).evaluate((el) => {
          const style = getComputedStyle(el);
          return {
            height: el.getBoundingClientRect().height - Number.parseFloat(style.borderTopWidth),
            padding: style.padding,
          };
        }),
      );
    }
    expect(boxes[0]).toEqual(
      isMobile
        ? { height: 116, padding: '20px 16px 28px' }
        : { height: 72, padding: '24px 32px 32px' },
    );
    for (const box of boxes.slice(1)) {
      expect(box).toEqual(boxes[0]);
    }
  });

  for (const path of ['/en', '/en/projects', '/en/about']) {
    test(`${path}: ends the page, at the bottom of the viewport when the page is short`, async ({
      page,
    }) => {
      await page.goto(path);
      const { bottom, page: pageHeight } = await footer(page).evaluate((el) => ({
        bottom: el.getBoundingClientRect().bottom + window.scrollY,
        page: document.documentElement.scrollHeight,
      }));
      expect(Math.round(bottom)).toBe(pageHeight);
      expect(pageHeight).toBeGreaterThanOrEqual(page.viewportSize()?.height ?? 0);
    });
  }
});

test.describe('classic scrollbars', () => {
  test.skip(({ isMobile }) => isMobile, 'Mobile scrollbars overlay the page');

  test('the header and footer content stay put between pages that scroll and pages that do not', async ({
    playwright,
    baseURL,
  }) => {
    // Playwright's headless Chromium hides scrollbars; this flag brings back the classic ones.
    const browser = await playwright.chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const boxes = [];
    for (const path of ['/en', '/en/projects', '/en/about', '/en/nope']) {
      await page.goto(new URL(path, baseURL).href);
      boxes.push(
        await page.evaluate(() => ({
          nav: document.querySelector('header nav')?.getBoundingClientRect().toJSON(),
          logo: document.querySelector('header a')?.getBoundingClientRect().toJSON(),
          footer: document.querySelector('footer')?.getBoundingClientRect().x,
        })),
      );
    }
    await page.goto(new URL('/en/about', baseURL).href);
    const scrollbar = await page.evaluate(() => innerWidth - document.documentElement.clientWidth);
    await browser.close();

    expect(scrollbar).toBeGreaterThan(0);
    for (const box of boxes.slice(1)) {
      expect(box).toEqual(boxes[0]);
    }
  });
});
