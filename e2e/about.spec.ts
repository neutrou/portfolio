import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

const ACCENT = 'rgb(245, 229, 10)';

const COPY = {
  en: {
    title: 'From the first sketch to the last deploy.',
    highlight: 'public health administration',
    talk: "Let's talk",
    cv: 'Download CV',
    process: 'One step at a time.',
    steps: ['I listen to your story first.', 'You watch it take shape.', 'Never left guessing.'],
    toolkit: 'What I build with.',
    columns: ['Languages', 'Frontend', 'Backend', 'Infra'],
    legend: { hover: 'Most used · hover for details', tap: 'Most used · tap for details' },
    experience: "Where I've built so far.",
    dates: ['Apr 2026 - Sep 2026', 'Feb 2024 - present', 'Jul 2024 - Jul 2026'],
  },
  fr: {
    title: 'Du premier croquis au dernier déploiement.',
    highlight: 'administration de la santé publique',
    talk: 'Parlons-en',
    cv: 'Télécharger mon CV',
    process: 'Une étape à la fois.',
    steps: [
      "J'écoute d'abord votre histoire.",
      'Vous le voyez prendre forme.',
      'Jamais dans le flou.',
    ],
    toolkit: 'Avec quoi je construis.',
    columns: ['Langages', 'Frontend', 'Backend', 'Infra'],
    legend: {
      hover: 'Les plus utilisés · survolez pour les détails',
      tap: 'Les plus utilisés · touchez pour les détails',
    },
    experience: "Là où j'ai construit jusqu'ici.",
    dates: ['04/2026 - 09/2026', '02/2024 - présent', '07/2024 - 07/2026'],
  },
} as const;

const intro = (page: Page) => page.getByRole('region', { name: COPY.en.title });
const process = (page: Page) => page.getByRole('region', { name: COPY.en.process });
const toolkit = (page: Page) => page.getByRole('region', { name: COPY.en.toolkit });
const experience = (page: Page) => page.getByRole('region', { name: COPY.en.experience });
const mostUsed = (page: Page) => toolkit(page).locator('li[tabindex="0"]');
const hud = (page: Page) =>
  page.locator('main [aria-hidden="true"]:has(> svg[viewBox="0 0 400 400"])');
const box = async (locator: Locator) => {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('not rendered');
  return rect;
};

for (const locale of ['en', 'fr'] as const) {
  const t = COPY[locale];

  test(`/${locale}/about: content, no axe violations`, async ({
    page,
    makeAxeBuilder,
    isMobile,
  }) => {
    await page.goto(`/${locale}/about`);
    const section = page.getByRole('region', { name: t.title });
    await expect(section.getByRole('heading', { level: 1 })).toHaveText(t.title);
    await expect(section.getByText(t.highlight, { exact: true })).toHaveCSS('color', ACCENT);
    await expect(section.getByRole('link', { name: t.talk })).toHaveAttribute('href', '#contact');
    await expect(section.getByRole('button', { name: t.cv })).toBeDisabled();
    const steps = page.getByRole('region', { name: t.process }).getByRole('heading', { level: 3 });
    await expect(steps).toHaveText([...t.steps]);
    const tools = page.getByRole('region', { name: t.toolkit });
    await expect(tools.getByRole('heading', { level: 3 })).toHaveText([...t.columns]);
    await expect(tools.getByText(t.legend.hover)).toBeVisible({ visible: !isMobile });
    await expect(tools.getByText(t.legend.tap)).toBeVisible({ visible: isMobile });
    const entries = page.getByRole('region', { name: t.experience }).getByRole('listitem');
    await expect(entries.locator('> :first-child')).toHaveText([...t.dates]);
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });

  test(`/${locale}/about: nothing overflows`, async ({ page }) => {
    await page.goto(`/${locale}/about`);
    await page.evaluate(() => document.fonts.ready);
    const pageOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(pageOverflow).toBe(0);

    // Tooltips and corner brackets overhang their parent by design.
    await page.addStyleTag({ content: '[role="tooltip"], [data-corner] { display: none }' });
    const clipped = await page.evaluate(
      () =>
        [...document.querySelectorAll('main section *')].filter(
          (el) =>
            !(el instanceof SVGElement) &&
            el.scrollWidth > el.clientWidth + 0.5 &&
            getComputedStyle(el).overflow !== 'hidden',
        ).length,
    );
    expect(clipped).toBe(0);
  });
}

test('intro layout per breakpoint, as on the boards', async ({ page, isMobile }) => {
  await page.goto('/en/about');
  await page.evaluate(() => document.fonts.ready);
  const section = intro(page);
  const title = await box(section.getByRole('heading', { level: 1 }));
  const text = await box(section.locator('p').first());
  const scan = await box(hud(page));
  const talk = await box(section.getByRole('link', { name: COPY.en.talk }));
  const cv = await box(section.getByRole('button', { name: COPY.en.cv }));

  if (isMobile) {
    expect(scan.y).toBe(title.y + title.height + 22);
    expect(text.y).toBe(scan.y + scan.height + 22);
    expect([scan.width, scan.height]).toEqual([358, 358]);
    expect([talk.width, talk.height, cv.width, cv.height]).toEqual([358, 56, 358, 56]);
    expect(cv.y).toBe(talk.y + 56 + 22);
  } else {
    expect([title.x, text.width]).toEqual([112, 725]);
    expect(scan.x).toBe(112 + 725 + 72);
    expect(scan.x + scan.width).toBe(1328);
    expect([talk.height, cv.height]).toEqual([52, 52]);
    expect(cv.y).toBe(talk.y);
    expect(cv.x).toBe(talk.x + talk.width + 20);
  }
});

test('the second paragraph breaks before "I like explaining" on desktop only', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/about');
  await page.evaluate(() => document.fonts.ready);
  const startsALine = await intro(page)
    .locator('p')
    .nth(1)
    .evaluate((p) => {
      const node = [...p.childNodes].find((n) => n.textContent?.startsWith('I like'));
      if (!node) throw new Error('no second sentence');
      const range = document.createRange();
      range.setStart(node, 0);
      range.setEnd(node, 1);
      return (
        Math.round(range.getBoundingClientRect().left) ===
        Math.round(p.getBoundingClientRect().left)
      );
    });
  expect(startsALine).toBe(!isMobile);
});

test('process steps: three columns on desktop, stacked on mobile', async ({ page, isMobile }) => {
  await page.goto('/en/about');
  const steps = await process(page).getByRole('listitem').all();
  const boxes = await Promise.all(steps.map(box));
  if (isMobile) {
    expect(boxes.map((b) => b.width)).toEqual([358, 358, 358]);
    expect(boxes[1]?.y).toBe((boxes[0]?.y ?? 0) + (boxes[0]?.height ?? 0) + 12);
  } else {
    expect(new Set(boxes.map((b) => b.y)).size).toBe(1);
    expect(boxes[1]?.x).toBe((boxes[0]?.x ?? 0) + (boxes[0]?.width ?? 0) + 20);
  }
});

test('toolkit: four columns on desktop, two on mobile', async ({ page, isMobile }) => {
  await page.goto('/en/about');
  const columns = await toolkit(page).locator('[data-anchor^="toolkit-"]').all();
  const boxes = await Promise.all(columns.map(box));
  expect(new Set(boxes.map((b) => b.x)).size).toBe(isMobile ? 2 : 4);
  expect(new Set(boxes.map((b) => b.y)).size).toBe(isMobile ? 2 : 1);
});

for (const locale of ['en', 'fr'] as const) {
  test(`/${locale}/about: Tab reaches every toolkit tooltip and shows it inside the viewport`, async ({
    page,
  }) => {
    await page.goto(`/${locale}/about`);
    await page.evaluate(() => document.fonts.ready);
    const items = page.locator('main li[tabindex="0"]');
    await expect(items).toHaveCount(6);
    const allItems = await items.all();
    await page.getByRole('link', { name: COPY[locale].talk }).focus();
    for (const [index, item] of allItems.entries()) {
      await page.keyboard.press('Tab');
      await expect(item).toBeFocused();
      const opacities = allItems.map((_, i) => (i === index ? '1' : '0'));
      await expect
        .poll(() =>
          items
            .getByRole('tooltip')
            .evaluateAll((tips) => tips.map((tip) => getComputedStyle(tip).opacity)),
        )
        .toEqual(opacities);
      await expect(item.getByRole('tooltip')).toBeInViewport({ ratio: 1 });
    }
  });
}

test('toolkit tooltip: on hover with a mouse, on tap on a touch screen', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/about');
  const [first, second] = [mostUsed(page).nth(0), mostUsed(page).nth(1)];
  const [firstTooltip, secondTooltip] = [first.getByRole('tooltip'), second.getByRole('tooltip')];
  await expect(firstTooltip).toHaveCSS('opacity', '0');
  if (isMobile) {
    await first.tap();
    await expect(firstTooltip).toHaveCSS('opacity', '1');
    await second.tap();
  } else {
    await first.click();
    await expect(firstTooltip).toHaveCSS('opacity', '1');
    await second.hover();
  }
  await expect(firstTooltip).toHaveCSS('opacity', '0');
  await expect(secondTooltip).toHaveCSS('opacity', '1');
});

test('toolkit tooltip: appears without moving under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/about');
  const tooltip = mostUsed(page).first().getByRole('tooltip');
  await expect(tooltip).toHaveCSS('transition-property', 'none');
  await expect(tooltip).toHaveCSS('translate', /^(none|0px)$/);
});

test('experience: dates beside the text on desktop, above it on mobile', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/about');
  await page.evaluate(() => document.fonts.ready);
  const entries = experience(page).getByRole('listitem');
  const date = await box(entries.first().locator('> :first-child'));
  const role = await box(entries.first().getByRole('heading', { level: 3 }));
  if (isMobile) {
    expect(role.x).toBe(date.x);
    expect(role.y).toBe(date.y + date.height + 6);
  } else {
    expect([date.width, role.x]).toEqual([160, date.x + 160 + 32]);
  }
  await expect(entries.last()).toHaveCSS('border-bottom-width', isMobile ? '1px' : '0px');
});

test('ScanHud: stops moving under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/about');
  const animated = await hud(page).evaluate(
    (el) =>
      [...el.querySelectorAll('*')].filter(
        (child) => getComputedStyle(child).animationName !== 'none',
      ).length,
  );
  expect(animated).toBe(0);
});
