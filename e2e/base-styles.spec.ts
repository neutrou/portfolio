import { expect, test } from './fixtures';

/** Token values as the browser reports them. */
const BG = 'rgb(10, 11, 16)';
const FG = 'rgb(232, 230, 227)';
const ACCENT = 'rgb(245, 229, 10)';
const SIGNAL = 'rgb(45, 226, 230)';

test.beforeEach(async ({ page }) => {
  await page.goto('/en');
});

test('body uses the design background, text color, Inter, antialiasing and normal line height', async ({
  page,
}) => {
  const body = await page.evaluate(() => {
    const style = getComputedStyle(document.body);
    return {
      background: style.backgroundColor,
      color: style.color,
      font: style.fontFamily,
      smoothing: style.getPropertyValue('-webkit-font-smoothing'),
      lineHeight: style.lineHeight,
    };
  });
  expect(body).toEqual({
    background: BG,
    color: FG,
    font: expect.stringMatching(/^"?Inter"?,/),
    smoothing: 'antialiased',
    lineHeight: 'normal',
  });
});

test('links are fg, and accent on hover (mouse only)', async ({ page, isMobile }) => {
  await page.evaluate(() => {
    const link = document.createElement('a');
    link.href = '#';
    link.id = 'probe';
    link.textContent = 'Probe link';
    document.body.append(link);
  });
  const link = page.locator('#probe');
  await expect(link).toHaveCSS('color', FG);
  await link.hover();
  // Touch devices get no hover style (no sticky hover after a tap).
  await expect(link).toHaveCSS('color', isMobile ? FG : ACCENT);
});

test('keyboard focus shows the 2px signal ring, offset 4px', async ({ page }) => {
  await page.evaluate(() => {
    const button = document.createElement('button');
    button.id = 'probe';
    button.textContent = 'Probe button';
    document.body.prepend(button);
  });
  await page.keyboard.press('Tab');
  const button = page.locator('#probe');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline', `2px solid ${SIGNAL}`);
  await expect(button).toHaveCSS('outline-offset', '4px');
});

test('reduced motion stops every animate-* element', async ({ page }) => {
  await page.evaluate(() => {
    const el = document.createElement('div');
    el.id = 'probe';
    el.className = 'animate-probe';
    el.style.animation = 'probe 1s infinite';
    document.body.append(el);
  });
  const probe = page.locator('#probe');
  await expect(probe).toHaveCSS('animation-name', 'probe');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(probe).toHaveCSS('animation-name', 'none');
});
