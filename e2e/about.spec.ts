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
  },
} as const;

const intro = (page: Page) => page.getByRole('region', { name: COPY.en.title });
const process = (page: Page) => page.getByRole('region', { name: COPY.en.process });
const hud = (page: Page) =>
  page.locator('main [aria-hidden="true"]:has(> svg[viewBox="0 0 400 400"])');
const box = async (locator: Locator) => {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('not rendered');
  return rect;
};

for (const locale of ['en', 'fr'] as const) {
  const t = COPY[locale];

  test(`/${locale}/about: intro and process, no axe violations`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await page.goto(`/${locale}/about`);
    const section = page.getByRole('region', { name: t.title });
    await expect(section.getByRole('heading', { level: 1 })).toHaveText(t.title);
    await expect(section.getByText(t.highlight, { exact: true })).toHaveCSS('color', ACCENT);
    await expect(section.getByRole('link', { name: t.talk })).toHaveAttribute('href', '#contact');
    await expect(section.getByRole('button', { name: t.cv })).toBeDisabled();
    const steps = page.getByRole('region', { name: t.process }).getByRole('heading', { level: 3 });
    await expect(steps).toHaveText([...t.steps]);
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });

  test(`/${locale}/about: nothing overflows`, async ({ page }) => {
    await page.goto(`/${locale}/about`);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      clipped: [...document.querySelectorAll('main section *')].filter(
        (el) =>
          !(el instanceof SVGElement) &&
          el.scrollWidth > el.clientWidth + 0.5 &&
          getComputedStyle(el).overflow !== 'hidden',
      ).length,
    }));
    expect(overflow).toEqual({ page: 0, clipped: 0 });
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
