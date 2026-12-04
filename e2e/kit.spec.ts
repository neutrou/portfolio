import { expect, test } from './fixtures';

test.beforeEach(async ({ page }) => {
  const response = await page.goto('/en/kit');
  expect(response?.status()).toBe(200);
});

test('kit renders, is noindex and has no WCAG A/AA violations', async ({
  page,
  makeAxeBuilder,
}) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Kit' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  for (const name of ['Colors', 'Typography', 'Layout', 'Shapes & utilities', 'Motion']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }

  const results = await makeAxeBuilder().analyze();
  expect(results.violations).toEqual([]);
});

test('the page never scrolls sideways (wide demos scroll inside their own box)', async ({
  page,
}) => {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
});

test('the reduce-motion toggle stops every animation demo', async ({ page }) => {
  const toggle = page.locator('#motion').getByRole('button', { name: /reduce motion/i });
  const demos = page.locator('[data-testid^="animate-"]');
  await expect(demos).toHaveCount(13);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  for (const demo of await demos.all()) {
    await expect(demo).not.toHaveCSS('animation-name', 'none');
  }

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  for (const demo of await demos.all()) {
    await expect(demo).toHaveCSS('animation-name', 'none');
  }
});

test.describe('buttons', () => {
  const ACCENT = 'rgb(245, 229, 10)';
  const ACCENT_HOVER = 'rgb(255, 242, 90)';
  const LINE = 'rgb(42, 46, 61)';
  const SHIFTED = 'matrix(1, 0, 0, 1, 2, -2)';

  const inCell = (page: import('@playwright/test').Page, cell: string) =>
    page.getByTestId(`button-${cell}`).getByRole('button');
  /** The primary's clipped inner layer, which carries the fill. */
  const face = (button: import('@playwright/test').Locator) => button.locator('> span');

  test('primary: real hover matches the forced hover (mouse only)', async ({ page, isMobile }) => {
    const real = inCell(page, 'primary-default');
    await real.hover();
    if (isMobile) {
      // Touch devices get no hover style (no sticky hover after a tap).
      await expect(face(real)).toHaveCSS('background-color', ACCENT);
      await expect(real).toHaveCSS('transform', 'none');
    } else {
      await expect(face(real)).toHaveCSS('background-color', ACCENT_HOVER);
      await expect(real).toHaveCSS('transform', SHIFTED);
    }
    const forced = inCell(page, 'primary-hover');
    await expect(face(forced)).toHaveCSS('background-color', ACCENT_HOVER);
    await expect(forced).toHaveCSS('transform', SHIFTED);
  });

  test('primary: hovering a disabled button changes nothing', async ({ page }) => {
    const disabled = inCell(page, 'primary-disabled');
    await disabled.hover({ force: true });
    await expect(face(disabled)).toHaveCSS('background-color', LINE);
    await expect(disabled).toHaveCSS('transform', 'none');
  });

  test('keyboard focus ring: 4px on primary and tertiary, 6px on secondary', async ({ page }) => {
    for (const [variant, offset] of [
      ['primary', '4px'],
      ['secondary', '6px'],
      ['tertiary', '4px'],
    ] as const) {
      const button = inCell(page, `${variant}-default`);
      await button.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await expect(button).toBeFocused();
      await expect(button).toHaveCSS('outline-style', 'solid');
      await expect(button).toHaveCSS('outline-offset', offset);
      // The ring is drawn on an unclipped element, so it is actually visible.
      await expect(button).toHaveCSS('clip-path', 'none');
      await expect(inCell(page, `${variant}-focus`)).toHaveCSS('outline-offset', offset);
    }
  });

  test('the playground updates the preview from its controls', async ({ page }) => {
    const preview = page.getByRole('region', { name: 'Preview' });
    await page.getByLabel('Label').fill('Write an email');
    await page.getByLabel('Variant').selectOption('secondary');
    await expect(preview.getByRole('button', { name: 'Write an email' })).toBeVisible();
    await page.getByLabel(/Height/).fill('56');
    await expect(page.locator('#buttons pre')).toContainText('className="[--btn-h:56px]"');
    await page.getByLabel(/Disabled/).check();
    await expect(preview.getByRole('button')).toBeDisabled();
  });
});

test.describe('primitives', () => {
  test('corner brackets: 3px lines sitting 1px outside the panel, sized by --corner', async ({
    page,
  }) => {
    const section = page.locator('#primitives');
    const hero = section.locator('[data-corner="top-left"]').first();
    await expect(hero).toHaveCSS('width', '28px');
    // Content-box, as on the boards: the 3px lines add to the 28px.
    expect((await hero.boundingBox())?.width).toBe(31);
    await expect(hero).toHaveCSS('border-top-width', '3px');
    await expect(hero).toHaveCSS('border-left-width', '3px');
    await expect(hero).toHaveCSS('border-top-color', 'rgb(245, 229, 10)');
    await expect(hero).toHaveCSS('top', '-1px');
    await expect(hero).toHaveCSS('left', '-1px');
  });

  test('the corner brackets playground draws the chosen corners', async ({ page }) => {
    const preview = page.getByRole('region', { name: 'Corner brackets preview' });
    await expect(preview.locator('[data-corner]')).toHaveCount(2);
    await page.getByRole('checkbox', { name: 'top-right' }).check();
    await expect(preview.locator('[data-corner]')).toHaveCount(3);
    await page.getByLabel('Size (--corner)').selectOption('28');
    await expect(preview.locator('[data-corner="top-right"]')).toHaveCSS('width', '28px');
    await expect(page.locator('#primitives pre')).toContainText('className="[--corner:28px]"');
  });
});

test.describe('scan hud', () => {
  const parts = (page: import('@playwright/test').Page) =>
    page.locator('#scan-hud [class*="animate-"]:not([data-motion])');

  test('every part moves, with the design keyframes', async ({ page }) => {
    await expect(parts(page)).toHaveCount(12);
    const names = await parts(page).evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).animationName),
    );
    expect(new Set(names)).toEqual(new Set(['blink', 'spin-forward', 'spin-reverse', 'hud-pulse']));
  });

  test('reduced motion stops every animated part', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(parts(page)).toHaveCount(12);
    for (const part of await parts(page).all()) {
      await expect(part).toHaveCSS('animation-name', 'none');
    }
  });

  test('the kit toggle previews reduced motion', async ({ page }) => {
    await page
      .locator('#scan-hud')
      .getByRole('button', { name: /reduce motion/i })
      .click();
    for (const part of await parts(page).all()) {
      await expect(part).toHaveCSS('animation-name', 'none');
    }
  });

  test('bottom-right shows the current Luxembourg UTC offset', async ({ page }) => {
    const expected = await page.evaluate(() =>
      new Intl.DateTimeFormat('en', { timeZone: 'Europe/Luxembourg', timeZoneName: 'shortOffset' })
        .formatToParts(new Date())
        .find((part) => part.type === 'timeZoneName')
        ?.value.replace(/^GMT/, 'UTC'),
    );
    await expect(page.locator('#scan-hud')).toContainText(expected ?? 'UTC');
  });
});

test.describe('availability', () => {
  const SIGNAL = 'rgb(45, 226, 230)';
  const ACCENT = 'rgb(245, 229, 10)';
  const chip = (page: import('@playwright/test').Page, status: 'open' | 'booked') =>
    page.getByTestId(`availability-chip-${status}`).getByRole('link');
  const card = (page: import('@playwright/test').Page, status: 'open' | 'booked') =>
    page.getByTestId(`availability-card-${status}`);

  test.describe('chip hover', () => {
    test.skip(({ isMobile }) => isMobile, 'Hover is mouse only');

    test('brightens the fill and border, the text keeps its color', async ({ page }) => {
      for (const [status, color] of [
        ['open', SIGNAL],
        ['booked', ACCENT],
      ] as const) {
        const link = chip(page, status);
        const idle = await link.evaluate((element) => {
          const style = getComputedStyle(element);
          return [style.backgroundColor, style.borderColor];
        });
        await link.hover();
        await expect(link).toHaveCSS('color', color);
        await expect
          .poll(() =>
            link.evaluate((element) => {
              const style = getComputedStyle(element);
              return [style.backgroundColor, style.borderColor];
            }),
          )
          .not.toEqual(idle);
      }
    });
  });

  test('chip focus ring: signal when open, accent when booked', async ({ page }) => {
    for (const [status, color] of [
      ['open', SIGNAL],
      ['booked', ACCENT],
    ] as const) {
      const link = chip(page, status);
      await link.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      await expect(link).toHaveCSS('outline', `2px solid ${color}`);
      await expect(link).toHaveCSS('outline-offset', '4px');
    }
  });

  test('open card: label/value rows on mobile, three columns from md', async ({
    page,
    isMobile,
  }) => {
    const rows = card(page, 'open').locator('dl > div');
    await expect(rows).toHaveCount(3);
    const boxes = await rows.evaluateAll((elements) =>
      elements.map((row) => {
        const term = row.querySelector('dt')?.getBoundingClientRect();
        const value = row.querySelector('dd')?.getBoundingClientRect();
        return {
          termTop: term?.top,
          termBottom: term?.bottom,
          valueTop: value?.top,
          rowTop: row.getBoundingClientRect().top,
        };
      }),
    );
    const [first, second] = boxes;
    if (isMobile) {
      // Label and value on one line; rows stacked.
      for (const box of boxes) expect(box.valueTop).toBe(box.termTop);
      expect(second?.rowTop).toBeGreaterThan(first?.rowTop ?? 0);
    } else {
      // Value under its label; columns side by side.
      for (const box of boxes) expect(box.valueTop).toBeGreaterThan(box.termBottom ?? 0);
      expect(second?.rowTop).toBe(first?.rowTop);
    }
  });

  test('booked card: two columns at every size', async ({ page }) => {
    const rows = card(page, 'booked').locator('dl > div');
    await expect(rows).toHaveCount(2);
    const tops = await rows.evaluateAll((elements) =>
      elements.map((row) => row.getBoundingClientRect().top),
    );
    expect(tops[1]).toBe(tops[0]);
  });

  test('reduced motion stops the pulsing dots', async ({ page }) => {
    const dots = page.locator('#availability .animate-pulse-ring');
    await expect(dots).toHaveCount(2);
    for (const dot of await dots.all()) {
      await expect(dot).toHaveCSS('animation-name', 'pulse-ring');
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const dot of await dots.all()) {
      await expect(dot).toHaveCSS('animation-name', 'none');
    }
  });
});

test.describe('project card', () => {
  const LINE = 'rgb(42, 46, 61)';
  const LINE_STRONG = 'rgb(74, 80, 104)';
  const card = (page: import('@playwright/test').Page, slug: string) =>
    page.getByTestId(slug).getByRole('article');

  test.describe('hover', () => {
    test.skip(({ isMobile }) => isMobile, 'Desktop board only, mouse only');

    test('lifts the card 3px and brightens its border', async ({ page }) => {
      const article = card(page, 'kit-both-links');
      await expect(article).toHaveCSS('border-top-color', LINE);
      await article.hover();
      await expect(article).toHaveCSS('border-top-color', LINE_STRONG);
      // Tailwind's translate utilities set the `translate` property.
      await expect(article).toHaveCSS('translate', '0px -3px');
      await expect(article).toHaveCSS('transition-property', 'border-color, translate');
    });

    test('reduced motion: the border still brightens, the card does not move', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const article = card(page, 'kit-both-links');
      await article.hover();
      await expect(article).toHaveCSS('border-top-color', LINE_STRONG);
      await expect(article).toHaveCSS('translate', 'none');
    });
  });

  test('links: 44px text links on desktop, 50px bordered buttons on mobile', async ({
    page,
    isMobile,
  }) => {
    const links = card(page, 'kit-both-links').getByRole('link');
    await expect(links).toHaveCount(2);
    for (const link of await links.all()) {
      const box = await link.boundingBox();
      // Mobile: 48px plus the 1px borders, as the content-box board renders it.
      expect(box?.height).toBe(isMobile ? 50 : 44);
      await expect(link).toHaveCSS('border-top-width', isMobile ? '1px' : '0px');
    }
  });

  test('a project without links has no link row', async ({ page }) => {
    await expect(card(page, 'kit-no-links').getByRole('link')).toHaveCount(0);
    await expect(card(page, 'kit-live-only').getByRole('link')).toHaveCount(1);
  });
});
