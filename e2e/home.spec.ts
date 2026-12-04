import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

const ACCENT = 'rgb(245, 229, 10)';

const COPY = {
  en: {
    title: 'Your problem is my next project.',
    highlight: 'next project',
    kicker: 'Fullstack software engineer',
    chip: 'Open to work',
    work: 'See my work',
    talk: "Let's talk",
  },
  fr: {
    title: 'Votre problème est mon prochain projet.',
    highlight: 'prochain projet',
    kicker: 'Ingénieur logiciel fullstack',
    chip: 'Ouvert aux missions',
    work: 'Voir mes projets',
    talk: 'Parlons-en',
  },
} as const;

const hero = (page: Page) => page.getByRole('main').getByRole('region');
const box = async (locator: Locator) => {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('not rendered');
  return rect;
};

for (const locale of ['en', 'fr'] as const) {
  const t = COPY[locale];

  test(`/${locale}: the hero, named by its headline, links to Projects and Contact`, async ({
    page,
  }) => {
    await page.goto(`/${locale}`);
    const section = hero(page);
    await expect(section).toHaveAccessibleName(t.title);
    await expect(section.getByRole('heading', { level: 1 })).toHaveText(t.title);
    await expect(section.getByText(t.highlight, { exact: true })).toHaveCSS('color', ACCENT);
    await expect(section.getByText(t.kicker)).toBeVisible();
    await expect(section.getByRole('link', { name: t.chip })).toHaveAttribute(
      'href',
      `/${locale}/about#contact`,
    );
    await expect(section.getByRole('link', { name: t.work })).toHaveAttribute(
      'href',
      `/${locale}/projects`,
    );
    await expect(section.getByRole('link', { name: t.talk })).toHaveAttribute(
      'href',
      `/${locale}/about#contact`,
    );
  });

  test(`/${locale}: nothing overflows`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => {
      const section = document.querySelector('main section');
      if (!section) throw new Error('no hero');
      const inner = section.getBoundingClientRect();
      const { paddingLeft, paddingRight } = getComputedStyle(section);
      const left = inner.left + 1 + Number.parseFloat(paddingLeft);
      const right = inner.right - 1 - Number.parseFloat(paddingRight);
      // Every piece of content, not the corner brackets (1px outside, by design).
      const content = [...section.querySelectorAll(':scope > :not([aria-hidden]), :scope > * *')];
      return {
        page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        outside: content
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && (rect.left < left - 0.5 || rect.right > right + 0.5);
          })
          .map((el) => el.textContent?.trim().slice(0, 30)),
        clipped: content.filter((el) => el.scrollWidth > el.clientWidth + 0.5).length,
      };
    });
    expect(overflow).toEqual({ page: 0, outside: [], clipped: 0 });
  });
}

test('layout per breakpoint, as on the boards', async ({ page, isMobile }) => {
  await page.goto('/en');
  const section = hero(page);
  const kicker = await box(section.getByText(COPY.en.kicker));
  const chip = await box(section.getByRole('link', { name: COPY.en.chip }));
  const work = await box(section.getByRole('link', { name: COPY.en.work }));
  const talk = await box(section.getByRole('link', { name: COPY.en.talk }));
  expect([work.height, talk.height]).toEqual([56, 56]);

  if (isMobile) {
    // Chip above the kicker; "Let's talk" above "See my work", both full width.
    expect(chip.y + chip.height).toBeLessThan(kicker.y);
    expect(talk.y + talk.height + 20).toBe(work.y);
    expect([talk.width, work.width]).toEqual([312, 312]);
  } else {
    // Kicker left, chip right; "See my work" left, "Let's talk" right.
    expect(kicker.x).toBeLessThan(chip.x);
    expect(work.x).toBeLessThan(talk.x);
    expect(work.y).toBe(talk.y);
    const panel = await box(section);
    expect(Math.round(talk.x + talk.width)).toBe(Math.round(panel.x + panel.width - 73));
  }
});

test('the hero sits centered between header and footer', async ({ page }) => {
  await page.goto('/en');
  const main = page.getByRole('main');
  const { top, bottom } = await main.evaluate((el) => {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const section = el.querySelector('section')?.getBoundingClientRect();
    if (!section) throw new Error('no hero');
    return {
      top: section.top - rect.top - Number.parseFloat(style.paddingTop),
      bottom: rect.bottom - Number.parseFloat(style.paddingBottom) - section.bottom,
    };
  });
  expect(Math.abs(top - bottom)).toBeLessThan(1);
});

test("See my work: the boards' 56px brackets", async ({ page }) => {
  await page.goto('/en');
  const work = hero(page).getByRole('link', { name: COPY.en.work });
  await expect(work.locator('svg[data-bracket="56"]')).toHaveCount(2);
  for (const svg of await work.locator('svg[data-bracket="56"]').all()) {
    await expect(svg).toBeVisible();
    expect((await box(svg)).height).toBe(56);
  }
  for (const svg of await work.locator('svg[data-bracket="52"]').all()) {
    await expect(svg).toBeHidden();
  }
});
