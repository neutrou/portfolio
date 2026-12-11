import type { Locator, Page } from '@playwright/test';
import { site } from '@/config/site';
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
    dates: ['04/2026 - 09/2026', '02/2024 - present', '07/2024 - 07/2026'],
    contact: 'Tell me what you need.',
    channels: ['LinkedIn', 'GitHub', 'Grab a coffee'],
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
    contact: 'Dites-moi ce dont vous avez besoin.',
    channels: ['LinkedIn', 'GitHub', 'Prendre un café'],
  },
} as const;

const intro = (page: Page) => page.getByRole('region', { name: COPY.en.title });
const process = (page: Page) => page.getByRole('region', { name: COPY.en.process });
const toolkit = (page: Page) => page.getByRole('region', { name: COPY.en.toolkit });
const experience = (page: Page) => page.getByRole('region', { name: COPY.en.experience });
const contact = (page: Page) => page.getByRole('region', { name: COPY.en.contact });
const emailPanel = (page: Page) => page.locator('[data-anchor="contact-email"]');
const mostUsed = (page: Page) => toolkit(page).locator('li[tabindex="0"]');
const hud = (page: Page) =>
  page.locator('main [aria-hidden="true"]:has(> svg[viewBox="0 0 400 400"])');
const cvButton = (scope: Page | Locator, locale: 'en' | 'fr') =>
  scope.getByRole(site.cv[locale] ? 'link' : 'button', { name: COPY[locale].cv });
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
    const steps = page.getByRole('region', { name: t.process }).getByRole('heading', { level: 3 });
    await expect(steps).toHaveText([...t.steps]);
    const tools = page.getByRole('region', { name: t.toolkit });
    await expect(tools.getByRole('heading', { level: 3 })).toHaveText([...t.columns]);
    await expect(tools.getByText(t.legend.hover)).toBeVisible({ visible: !isMobile });
    await expect(tools.getByText(t.legend.tap)).toBeVisible({ visible: isMobile });
    const entries = page.getByRole('region', { name: t.experience }).getByRole('listitem');
    await expect(entries.locator('> :first-child')).toHaveText([...t.dates]);
    const channels = page.getByRole('region', { name: t.contact }).getByRole('listitem');
    await expect(channels).toContainText([...t.channels]);
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });

  test(`/${locale}/about: "Download CV" is disabled while there is no CV`, async ({ page }) => {
    test.skip(Boolean(site.cv[locale]), 'a CV is set');
    await page.goto(`/${locale}/about`);
    await expect(cvButton(page.locator('main'), locale)).toBeDisabled();
  });

  test(`/${locale}/about: "Download CV" downloads the PDF`, async ({ page }) => {
    const path = site.cv[locale];
    if (!path) return test.skip(true, 'no CV yet');
    await page.goto(`/${locale}/about`);
    const link = cvButton(page.locator('main'), locale);
    await expect(link).toHaveAttribute('href', path);

    const response = await page.request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('application/pdf');
    expect((await response.body()).byteLength).toBeGreaterThan(0);

    const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
    expect(download.suggestedFilename()).toBe(`Victor-Algranti-CV-${locale.toUpperCase()}.pdf`);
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
  const cv = await box(cvButton(section, 'en'));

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
    const lastIntroControl = site.cv[locale]
      ? cvButton(page, locale)
      : page.getByRole('link', { name: COPY[locale].talk });
    await lastIntroControl.focus();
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
    expect([date.width, role.x]).toEqual([160, date.x + 160 + 12]);
  }
  await expect(entries.last()).toHaveCSS('border-bottom-width', isMobile ? '1px' : '0px');
});

test('experience: the supervisor quote, caption beside it on desktop, below it on mobile', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/about');
  await page.evaluate(() => document.fonts.ready);
  const figure = experience(page).getByRole('listitem').first().getByRole('figure');
  const card = await box(figure);
  const summary = await box(experience(page).getByRole('listitem').first().locator('p'));
  const quote = await box(figure.getByRole('blockquote'));
  const caption = await box(figure.locator('figcaption'));
  const offset = (inner: { x: number; y: number }) => [
    Math.round(inner.x - card.x),
    Math.round(inner.y - card.y),
  ];
  expect(card.x).toBe(summary.x);
  if (isMobile) {
    expect([card.width, Math.round(card.y - summary.y - summary.height)]).toEqual([358, 6 + 12]);
    expect([...offset(caption), caption.width]).toEqual([1, 216, 356]);
    expect([...offset(quote), quote.width]).toEqual([21, 49, 316]);
  } else {
    expect([card.width, Math.round(card.y - summary.y - summary.height)]).toEqual([902, 6 + 16]);
    expect([...offset(caption), caption.width]).toEqual([640, 1, 261]);
    expect([...offset(quote), quote.width]).toEqual([60, 25, 560]);
  }
  const note = await box(figure.getByText('Translated from French'));
  expect([note.x, Math.round(note.y - quote.y - quote.height)]).toEqual([quote.x, 10]);
  await expect(figure).toHaveCSS('background-color', 'rgb(16, 18, 26)');
  await expect(figure.locator('[aria-hidden="true"]')).toHaveCSS('color', 'rgb(45, 226, 230)');
});

test('"Let\'s talk" scrolls to the contact section, clear of the sticky header', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/about');
  await page.evaluate(() => document.fonts.ready);
  await intro(page).getByRole('link', { name: COPY.en.talk }).click();
  await expect(page).toHaveURL('/en/about#contact');
  await expect.poll(async () => Math.round((await box(contact(page))).y)).toBe(isMobile ? 84 : 100);
  const header = await box(page.getByRole('banner'));
  expect(header.y + header.height).toBeLessThan(isMobile ? 84 : 100);
});

test('contact: the order of the blocks per breakpoint, as on the boards', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/about');
  await page.evaluate(() => document.fonts.ready);
  const title = await box(contact(page).getByRole('heading', { level: 2 }));
  const card = await box(contact(page).getByRole('heading', { name: 'Open to work' }));
  const panel = await box(emailPanel(page));
  const channels = await box(contact(page).getByRole('list'));
  const copy = await box(contact(page).getByRole('button', { name: 'Copy address' }));
  const write = await box(contact(page).getByRole('link', { name: 'Write an email' }));
  expect([copy.height, write.height]).toEqual([56, 56]);
  if (isMobile) {
    expect(panel.y).toBeGreaterThan(title.y);
    expect(card.y).toBeGreaterThan(panel.y + panel.height);
    expect(channels.y).toBeGreaterThan(card.y);
    expect(copy.y).toBe(write.y + 56 + 14);
    expect(copy.width).toBe(write.width);
  } else {
    expect(card.x).toBeGreaterThan(title.x + title.width);
    expect(panel.y).toBeGreaterThan(card.y);
    expect(channels.y).toBeGreaterThan(panel.y + panel.height);
    expect([write.x, write.y]).toEqual([copy.x + copy.width + 16, copy.y]);
  }
});

test('channel cards: the arrow moves on hover, not under reduced motion', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Hover needs a mouse');
  await page.goto('/en/about');
  const card = contact(page).getByRole('link', { name: 'GitHub' });
  const arrow = card.locator('svg');
  await card.hover();
  await expect(card).toHaveCSS('border-color', 'rgb(74, 80, 104)');
  await expect(card).toHaveCSS('background-color', 'rgb(21, 24, 35)');
  await expect(arrow).toHaveCSS('color', ACCENT);
  await expect(arrow).toHaveCSS('translate', '3px -3px');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(arrow).toHaveCSS('translate', 'none');
});

test('"Copy address" copies it, then resets', async ({ page, context, makeAxeBuilder }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en/about');
  await contact(page).getByRole('button', { name: 'Copy address' }).click();
  await expect(contact(page).getByRole('button', { name: 'Copied' })).toBeVisible();
  await expect(contact(page).getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'victoralgranti@icloud.com',
  );
  expect((await makeAxeBuilder().include('#contact').analyze()).violations).toEqual([]);
  await expect(contact(page).getByRole('button', { name: 'Copy address' })).toBeVisible();
});

test('"Copy address" says how to copy by hand when the browser refuses', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await page.goto('/en/about');
  await contact(page).getByRole('button', { name: 'Copy address' }).click();
  await expect(
    contact(page).getByRole('button', {
      name: isMobile ? 'Press and hold to copy' : 'Select to copy',
      exact: true,
    }),
  ).toBeVisible();
});

test('a language switch keeps the scroll position and "Copied"', async ({
  page,
  context,
  isMobile,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en/about');
  await page.evaluate(() => document.fonts.ready);
  // The content at the top of the viewport is what stays put: French text is longer below it.
  const section = page.locator('#contact');
  await section.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top));
  await contact(page).getByRole('button', { name: 'Copy address' }).click();
  await expect(contact(page).getByRole('button', { name: 'Copied' })).toBeVisible();
  const before = (await box(section)).y;
  expect(Math.abs(before)).toBeLessThanOrEqual(1);

  if (isMobile) {
    await page.getByRole('button', { name: 'Language: English' }).click();
    await page.getByRole('menuitemradio', { name: 'Français' }).click();
  } else {
    await page.getByRole('link', { name: 'FR Français' }).click();
  }

  await expect(page).toHaveURL('/fr/about');
  await expect(page.getByRole('button', { name: 'Copiée' })).toBeVisible();
  await expect.poll(async () => Math.abs((await box(section)).y - before)).toBeLessThanOrEqual(1);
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
