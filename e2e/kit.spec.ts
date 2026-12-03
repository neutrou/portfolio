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
