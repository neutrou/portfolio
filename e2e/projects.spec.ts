import type { Locator, Page } from '@playwright/test';
import { expect, serveNoScratchProjects, test } from './fixtures';

const FG = 'rgb(232, 230, 227)';
const FG_SUBTLE = 'rgb(144, 150, 168)';
const FG_HOVER = 'rgb(201, 205, 216)';
const SIGNAL = 'rgb(45, 226, 230)';

const NAMES = [
  'Digital Transformatioun',
  'Portfolio',
  'Red Tetris',
  'Gomoku',
  'Multilayer Perceptron',
  'Expert System',
  'Malloc',
  'Transcendence',
  'Webserv',
  'Cub3D',
];

const COPY = {
  en: {
    kicker: 'Selected work',
    title: 'Projects',
    cta: 'Get in touch',
    ctaTitle: 'Have a project in mind?',
    facts: ['In production · 2026 · Solo', 'In production · 2027 · Solo'],
  },
  fr: {
    kicker: 'Travaux sélectionnés',
    title: 'Projets',
    cta: 'Me contacter',
    ctaTitle: 'Un projet en tête ?',
    facts: ['En production · 2026 · Solo', 'En production · 2027 · Solo'],
  },
} as const;

const main = (page: Page) => page.getByRole('main');
const tablist = (page: Page) => page.getByRole('tablist');
const tabs = (page: Page) => page.getByRole('tab');
const preview = (page: Page) => page.getByRole('tabpanel');
const cta = (page: Page) => main(page).locator(':scope > div').last();

const box = async (locator: Locator) => {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('not rendered');
  return rect;
};

async function rowsOnOneLine(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => ({
    wrapped: [...document.querySelectorAll('[role="tab"] > span')].filter(
      (span) => span.getBoundingClientRect().height > 40,
    ).length,
    clipped: [...document.querySelectorAll('[role="tab"]')].filter(
      (tab) => tab.scrollWidth > tab.clientWidth,
    ).length,
    page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
}

for (const locale of ['en', 'fr'] as const) {
  const t = COPY[locale];

  test(`/${locale}/projects: title, projects, contact CTA, no project links; no WCAG A/AA violations`, async ({
    page,
    makeAxeBuilder,
    isMobile,
  }) => {
    const response = await page.goto(`/${locale}/projects`);
    expect(response?.status()).toBe(200);
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText(t.title);
    await expect(main(page).getByText(t.kicker, { exact: true })).toBeVisible();
    // No intro sentence: the title block holds the kicker and the title only.
    await expect(
      main(page).locator(':scope > div').first().locator('p:not([role="status"])'),
    ).toHaveCount(0);

    if (isMobile) {
      const cards = main(page).getByRole('article');
      await expect(cards.getByRole('heading', { level: 2 })).toHaveText(NAMES);
      await expect(cards.first()).toContainText(t.facts[0]);
      await expect(tablist(page)).toBeHidden();
    } else {
      await expect(tablist(page)).toHaveAccessibleName(t.title);
      await expect(tabs(page).locator('span:nth-child(2)')).toHaveText(NAMES, {
        ignoreCase: true,
      });
      await expect(preview(page).getByRole('heading', { level: 2 })).toHaveText(
        'Digital Transformatioun',
      );
      await expect(preview(page)).toContainText(t.facts[0]);
    }

    await expect(main(page).getByRole('link')).toHaveCount(1);
    await expect(cta(page).getByText(t.ctaTitle)).toBeVisible();
    await expect(cta(page).getByRole('link', { name: t.cta })).toHaveAttribute(
      'href',
      `/${locale}/about#contact`,
    );

    const results = await makeAxeBuilder().analyze();
    expect(results.violations).toEqual([]);
  });

  test(`/${locale}/projects: rows never wrap, nothing overflows`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'the list is desktop only');
    for (const viewport of [
      { width: 1041, height: 900 },
      { width: 1280, height: 621 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(`/${locale}/projects`);
      expect(await rowsOnOneLine(page), JSON.stringify(viewport)).toEqual({
        wrapped: 0,
        clipped: 0,
        page: 0,
      });
    }
  });
}

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop board');

  test('one screen: header to footer, nothing scrolls but the list', async ({ page }) => {
    await page.goto('/en/projects');
    const { scroll, footerBottom } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollHeight - innerHeight,
      footerBottom: document.querySelector('footer')?.getBoundingClientRect().bottom,
    }));
    expect(scroll).toBe(0);
    expect(footerBottom).toBe(900);
    await expect(tablist(page)).toHaveCSS('overflow-y', 'auto');
    await expect(tablist(page)).toHaveCSS('overscroll-behavior-y', 'contain');
    await expect(page.getByRole('contentinfo')).toHaveCSS('padding-top', '24px');
    await expect(page.getByRole('contentinfo')).toHaveCSS('padding-bottom', '32px');
  });

  test('the preview fills the height, its width following it', async ({ page }) => {
    await page.goto('/en/projects');
    const list = await box(tablist(page));
    const card = await box(preview(page));
    expect(card.height).toBe(list.height);
    const expected = Math.min(Math.max(440, ((list.height - 220) * 16) / 9), 0.58 * 1216) + 2;
    expect(card.width).toBeCloseTo(expected, 0);
    expect(card.x - (list.x + list.width)).toBeCloseTo(80, 0);
    const shot = await box(preview(page).locator(':scope > div').first());
    expect((shot.width / 16) * 9 + 1).toBeCloseTo(shot.height, 1);
  });

  for (const viewport of [
    { width: 1280, height: 621 },
    { width: 1366, height: 720 },
    { width: 1041, height: 720 },
  ]) {
    test(`${viewport.width}x${viewport.height}: the screenshot shrinks, the text stays in the preview`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      for (const locale of ['en', 'fr']) {
        await page.goto(`/${locale}/projects`);
        await page.evaluate(() => document.fonts.ready);
        for (const index of NAMES.keys()) {
          await tabs(page).nth(index).click();
          await expect(tabs(page).nth(index)).toHaveAttribute('aria-selected', 'true');
          const card = await box(preview(page));
          const stack = await box(preview(page).getByRole('list'));
          expect(stack.y + stack.height, `${locale}, ${NAMES[index]}`).toBeLessThan(
            card.y + card.height,
          );
        }
      }
    });
  }

  test('when the list needs room, the preview narrows (down to 280px), the rows never do', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1041, height: 900 });
    await page.goto('/fr/projects');
    const card = await box(preview(page));
    expect(card.width).toBeGreaterThanOrEqual(282);
    expect(card.width).toBeLessThan(400);
    expect(await rowsOnOneLine(page)).toEqual({ wrapped: 0, clipped: 0, page: 0 });
  });

  for (const viewport of [
    { width: 1040, height: 900 },
    { width: 768, height: 1024 },
    { width: 1440, height: 620 },
  ]) {
    test(`${viewport.width}x${viewport.height}: no one screen, the project cards and a scrolling page`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto('/en/projects');
      await expect(tablist(page)).toBeHidden();
      await expect(preview(page)).toBeHidden();
      const cards = main(page).getByRole('article');
      await expect(cards).toHaveCount(NAMES.length);
      const [a, b] = [await box(cards.nth(0)), await box(cards.nth(1))];
      expect(a.width).toBe(Math.min(viewport.width - 64, 1216));
      expect(b.y - (a.y + a.height)).toBe(20);
      await expect(cards.first().getByText('01', { exact: true })).toBeVisible();
      expect(
        await page.evaluate(() => ({
          scrolls: document.documentElement.scrollHeight > innerHeight,
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        })),
      ).toEqual({ scrolls: true, overflowX: 0 });
    });
  }

  test('rows: selected and unselected colors; hover only lightens the name', async ({ page }) => {
    await page.goto('/en/projects');
    const [first, second] = [tabs(page).nth(0), tabs(page).nth(1)];
    await expect(first).toHaveCSS('background-color', 'rgb(16, 18, 26)');
    await expect(first.locator('span').first()).toHaveCSS('color', SIGNAL);
    await expect(first.locator('span').nth(1)).toHaveCSS('color', FG);
    await expect(second).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(second.locator('span').first()).toHaveCSS('color', FG_SUBTLE);
    await expect(second.locator('span').nth(1)).toHaveCSS('color', FG_SUBTLE);
    expect((await box(second)).height).toBe(76);

    await second.hover();
    await expect(second.locator('span').nth(1)).toHaveCSS('color', FG_HOVER);
    await expect(second).toHaveAttribute('aria-selected', 'false');
    await expect(preview(page).getByRole('heading')).toHaveText('Digital Transformatioun');
  });

  test('click selects; the screenshot fades in (not under reduced motion)', async ({ page }) => {
    await page.goto('/en/projects');
    await tabs(page).nth(1).click();
    await expect(tabs(page).nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(preview(page)).toHaveAttribute('aria-labelledby', 'project-tab-02');
    await expect(preview(page).getByRole('heading')).toHaveText('Portfolio');
    const shot = preview(page).locator('.animate-shot-in');
    await expect(shot).toHaveCSS('animation-name', 'shot-in');
    await expect(shot).toHaveCSS('animation-duration', '0.18s');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await tabs(page).nth(0).click();
    await expect(preview(page).locator('.animate-shot-in')).toHaveCSS('animation-name', 'none');
  });

  test('keyboard: one Tab stop, arrows move and wrap, Home/End, focus selects', async ({
    page,
  }) => {
    await page.goto('/en/projects');
    await tabs(page).nth(0).focus();
    await page.keyboard.press('ArrowDown');
    await expect(tabs(page).nth(1)).toBeFocused();
    await expect(tabs(page).nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs(page).nth(1)).toHaveCSS('outline', `2px solid ${SIGNAL}`);
    await expect(tabs(page).nth(1)).toHaveCSS('outline-offset', '4px');
    await page.keyboard.press('Home');
    await expect(tabs(page).nth(0)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(tabs(page).last()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(tabs(page).nth(0)).toBeFocused();
    await page.keyboard.press('End');
    await expect(tabs(page).last()).toBeFocused();
    await expect(tabs(page).last()).toBeInViewport({ ratio: 0.99 });
    await expect(preview(page)).toHaveAttribute('aria-labelledby', 'project-tab-10');
    // The list is a single Tab stop: Tab leaves it.
    await page.keyboard.press('Tab');
    await expect(tablist(page).locator(':focus')).toHaveCount(0);
  });

  test('the selected project survives a language switch and a refresh', async ({ page }) => {
    await page.goto('/en/projects');
    await tabs(page).nth(1).click();
    await expect(page).toHaveURL('/en/projects?project=portfolio');
    // Replaced in place: Back leaves the page, it doesn't undo the selection.
    expect(await page.evaluate(() => history.length)).toBe(2);

    // Every frame through the switch: the first row must never show selected
    // (no frame of it, no color cross-fade from it). Same document: no reload.
    await page.evaluate(() => {
      const w = window as unknown as { firstRowFrames: string[] };
      w.firstRowFrames = [];
      const until = performance.now() + 1000;
      const tick = () => {
        const tab = document.querySelector('[role="tab"]');
        if (document.documentElement.lang === 'fr' && tab) {
          w.firstRowFrames.push(getComputedStyle(tab).backgroundColor);
        }
        if (performance.now() < until) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page
      .getByRole('group', { name: 'Language' })
      .getByRole('link', { name: 'FR Français' })
      .click();
    await expect(page).toHaveURL('/fr/projects?project=portfolio');
    await page.waitForTimeout(1000);
    const frames = await page.evaluate(
      () => (window as unknown as { firstRowFrames: string[] }).firstRowFrames,
    );
    expect(frames.length).toBeGreaterThan(10);
    expect(new Set(frames)).toEqual(new Set(['rgba(0, 0, 0, 0)']));
    await expect(tabs(page).nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(preview(page).getByRole('heading')).toHaveText('Portfolio');
    await expect(preview(page)).toContainText('En production · 2027 · Solo');

    await page.reload();
    await expect(tabs(page).nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(preview(page).getByRole('heading')).toHaveText('Portfolio');
  });

  test('the list fades its last 48px while more rows are below', async ({ page }) => {
    await page.goto('/en/projects?context=production');
    await expect(tabs(page)).toHaveCount(2);
    await expect(tablist(page)).toHaveCSS('mask-image', 'none');
    await page.goto('/en/projects');
    await expect(tablist(page)).not.toHaveCSS('mask-image', 'none');
    await tablist(page).evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect(tablist(page)).toHaveCSS('mask-image', 'none');
  });

  test('call to action: one compact row, 48px button', async ({ page }) => {
    await page.goto('/en/projects');
    expect((await box(cta(page).getByRole('link'))).height).toBe(48);
    await expect(cta(page)).toHaveCSS('padding', '16px 16px 16px 28px');
  });
});

test.describe('mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile board');

  test('cards: numbered, key facts, no category badge, no links, 20px apart', async ({ page }) => {
    await page.goto('/en/projects');
    const cards = main(page).getByRole('article');
    await expect(cards).toHaveCount(NAMES.length);
    const first = cards.first();
    await expect(first.getByText('01', { exact: true })).toBeVisible();
    await expect(first.getByText('Web app')).toHaveCount(0);
    await expect(first.getByRole('link')).toHaveCount(0);
    const [a, b] = [await box(cards.nth(0)), await box(cards.nth(1))];
    expect([a.x, a.width]).toEqual([16, 358]);
    expect(b.y - (a.y + a.height)).toBe(20);
    const shot = await box(first.locator(':scope > div').first());
    expect((shot.width / 16) * 9 + 1).toBeCloseTo(shot.height, 1);
  });

  test('the call to action sits on the footer: bordered, full-width 56px button', async ({
    page,
  }) => {
    await page.goto('/en/projects');
    await expect(cta(page)).toHaveCSS('border-bottom-width', '1px');
    const footerTop = await page
      .getByRole('contentinfo')
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(await cta(page).evaluate((el) => el.getBoundingClientRect().bottom)).toBe(footerTop);
    const link = await box(cta(page).getByRole('link'));
    expect([link.width, link.height]).toEqual([316, 56]);
  });
});

test('screenshot areas are sized by the layout, not by the images (no layout shift)', async ({
  page,
}) => {
  const boxes = async () => {
    await page.evaluate(() => document.fonts.ready);
    return page.evaluate(() =>
      [...document.querySelectorAll('main article, #preview')]
        .filter((el) => el.getBoundingClientRect().width > 0)
        .map((el) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return [x, y, width, height];
        }),
    );
  };
  await page.route(/\.(png|jpe?g|webp|avif)(\?|$)|\/_next\/image/, (route) => route.abort());
  await page.goto('/en/projects');
  const blocked = await boxes();
  await page.unrouteAll();
  await page.goto('/en/projects');
  await page.waitForLoadState('networkidle');
  expect(await boxes()).toEqual(blocked);
});

test('cards: only the first image loads right away, and barely weighs anything when hidden', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/projects');
  const images = main(page).locator('article img');
  await expect(images.first()).toHaveAttribute('loading', 'eager');
  await expect(images.nth(1)).toHaveAttribute('loading', 'lazy');
  await expect(images.first()).toHaveJSProperty('complete', true);
  const width = await images
    .first()
    .evaluate((el) =>
      el instanceof HTMLImageElement ? el.currentSrc.match(/[?&]w=(\d+)/)?.[1] : null,
    );
  if (isMobile) expect(Number(width)).toBeGreaterThanOrEqual(640);
  else expect(Number(width)).toBeLessThanOrEqual(64);
});

test.describe('filter', () => {
  const chips = (page: Page) =>
    page.getByRole('group', { name: /Filter projects|Filtrer les projets/ });
  const chip = (page: Page, name: string) => chips(page).getByRole('button', { name, exact: true });
  const status = (page: Page) => main(page).getByRole('status');
  /** The visible empty line (the list's on desktop, the cards' below). */
  const emptyLine = (page: Page, text: string) =>
    main(page).locator('p:not([role="status"])', { hasText: text }).filter({ visible: true });
  const SIGNAL_BG = 'rgb(45, 226, 230)';
  const LINE = 'rgb(42, 46, 61)';

  test('chips: All pressed by default, the boards sizes and colors per breakpoint', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/en/projects');
    await expect(chips(page).getByRole('button')).toHaveText([
      'All',
      'In production',
      'From scratch',
    ]);
    const all = chip(page, 'All');
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await expect(all).toHaveCSS('background-color', SIGNAL_BG);
    await expect(all).toHaveCSS('color', 'rgb(10, 11, 16)');
    const other = chip(page, 'From scratch');
    await expect(other).toHaveAttribute('aria-pressed', 'false');
    await expect(other).toHaveCSS('border-color', LINE);
    await expect(other).toHaveCSS('color', 'rgb(180, 185, 199)');
    expect((await box(other)).height).toBe(44);
    if (isMobile) {
      await expect(other).toHaveCSS('font-size', '11px');
      await expect(other).toHaveCSS('padding-left', '8px');
      const [a, c] = [await box(all), await box(other)];
      expect(a.x).toBe(16);
      expect(c.x + c.width).toBe(374); // the chips share the width
    } else {
      await expect(other).toHaveCSS('font-size', '12px');
      await expect(other).toHaveCSS('padding-left', '18px');
      expect(Math.round((await box(other)).x + (await box(other)).width)).toBe(1328);
      await other.hover();
      await expect(other).toHaveCSS('border-color', FG_SUBTLE);
    }
  });

  test('filtering: the URL, the list, "All" restores, a refresh keeps it', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/en/projects');
    const projects = isMobile
      ? main(page).getByRole('article').getByRole('heading', { level: 2 })
      : tabs(page).locator('span:nth-child(2)');

    await chip(page, 'From scratch').click();
    await expect(page).toHaveURL('/en/projects?context=scratch');
    await expect(chip(page, 'From scratch')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'All')).toHaveAttribute('aria-pressed', 'false');
    await expect(projects).toHaveText(NAMES.slice(2), { ignoreCase: true });
    await expect(status(page)).toHaveText('8 projects');

    await page.reload();
    await expect(chip(page, 'From scratch')).toHaveAttribute('aria-pressed', 'true');
    await expect(projects).toHaveText(NAMES.slice(2), { ignoreCase: true });

    await chip(page, 'In production').click();
    await expect(page).toHaveURL('/en/projects?context=production');
    await expect(projects).toHaveCount(2);
    await expect(status(page)).toHaveText('2 projects');

    await chip(page, 'All').click();
    await expect(page).toHaveURL('/en/projects');
    await expect(projects).toHaveCount(NAMES.length);
  });

  test('the empty line: one row-height line, mono, uppercase, subtle; no WCAG A/AA violations', async ({
    page,
    makeAxeBuilder,
  }) => {
    await serveNoScratchProjects(page);
    await page.goto('/en/projects?context=scratch');
    const line = emptyLine(page, 'No projects here yet');
    await expect(line).toBeVisible();
    await expect(status(page)).toHaveText('No projects here yet');
    await expect(preview(page)).toHaveCount(0);
    await expect(main(page).getByRole('article')).toHaveCount(0);
    expect((await box(line)).height).toBe(76);
    await expect(line).toHaveCSS('font-size', '12px');
    await expect(line).toHaveCSS('text-transform', 'uppercase');
    await expect(line).toHaveCSS('color', FG_SUBTLE);
    const results = await makeAxeBuilder().analyze();
    expect(results.violations).toEqual([]);
  });

  test('the filter survives a language switch', async ({ page, isMobile }) => {
    await page.goto('/en/projects');
    await chip(page, 'From scratch').click();
    if (isMobile) {
      await page.getByRole('button', { name: 'Language: English' }).click();
      await page.getByRole('menuitemradio', { name: /Français/ }).click();
    } else {
      await page
        .getByRole('group', { name: 'Language' })
        .getByRole('link', { name: 'FR Français' })
        .click();
    }
    await expect(page).toHaveURL('/fr/projects?context=scratch');
    await expect(chip(page, 'De zéro')).toHaveAttribute('aria-pressed', 'true');
    await expect(status(page)).toHaveText('8 projets');
  });

  test('picking a filter selects its first project', async ({ page, isMobile }) => {
    test.skip(isMobile, 'no selection on mobile');
    await page.goto('/en/projects');
    await tabs(page).nth(1).click();
    await expect(page).toHaveURL('/en/projects?project=portfolio');
    await chip(page, 'In production').click();
    await expect(page).toHaveURL('/en/projects?context=production');
    await expect(tabs(page).nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(preview(page).getByRole('heading')).toHaveText('Digital Transformatioun');
  });
});
