import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

const COPY = {
  en: {
    title: '404 · End of the line · Victor Algranti',
    heading: "This is it.It's the end of the line for me.But not for you.",
    stopsAriaLabel: 'Pick a stop',
    stops: ['Home', 'Projects', 'About'],
    youAreHere: 'You are here',
    keepRunning: "Keep runnin'",
  },
  fr: {
    title: '404 · Fin de la ligne · Victor Algranti',
    heading: "Ça y est.C'est la fin de la ligne pour moi.Mais pas pour vous.",
    stopsAriaLabel: 'Choisissez un arrêt',
    stops: ['Accueil', 'Projets', 'À propos'],
    youAreHere: 'Vous êtes ici',
    keepRunning: 'Reprendre la route',
  },
} as const;

const SIGNAL = 'rgb(45, 226, 230)';

const stops = (page: Page) => page.getByRole('navigation', { name: COPY.en.stopsAriaLabel });
const box = async (locator: Locator) => {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('not rendered');
  return rect;
};

test.describe('status and server HTML', () => {
  for (const path of ['/en/nope', '/fr/a/b', '/en/about/nope', '/en/wp-login.php', '/en/404']) {
    test(`${path} answers 404 with the page in the HTML`, async ({ request }) => {
      const locale = path.startsWith('/fr') ? 'fr' : 'en';
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(404);
      const html = await response.text();
      expect(html).toContain(`<html lang="${locale}"`);
      expect(html).toContain(`<title>${COPY[locale].title}</title>`);
      expect(html).toMatch(/<meta name="robots" content="noindex"/);
      expect(html).toContain(COPY[locale].youAreHere);
    });
  }

  test('an unknown path without a locale is localized first, then 404s', async ({ request }) => {
    const response = await request.get('/nope', {
      maxRedirects: 0,
      headers: { 'accept-language': 'fr' },
    });
    expect(response.status()).toBe(307);
    expect(response.headers()['location']).toMatch(/\/fr\/nope$/);
  });
});

for (const locale of ['en', 'fr'] as const) {
  const t = COPY[locale];

  test(`/${locale}: content, no axe violations, nothing overflows`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await page.goto(`/${locale}/nope`);
    await expect(page).toHaveTitle(t.title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(t.heading);
    const nav = page.getByRole('navigation', { name: t.stopsAriaLabel });
    await expect(nav.getByRole('link')).toHaveText([...t.stops]);
    await expect(nav.getByText(t.youAreHere)).toBeVisible();
    await expect(page.getByRole('link', { name: t.keepRunning })).toHaveAttribute(
      'href',
      `/${locale}`,
    );
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}

test('each stop and "Keep runnin\'" lead to their page', async ({ page }) => {
  for (const [name, url] of [
    ['Home', '/en'],
    ['Projects', '/en/projects'],
    ['About', '/en/about'],
  ] as const) {
    await page.goto('/en/nope');
    await stops(page).getByRole('link', { name }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(COPY.en.heading);
  }
  await page.goto('/en/nope');
  await page.getByRole('link', { name: COPY.en.keepRunning }).click();
  await expect(page).toHaveURL('/en');
});

test('the language switch keeps the unknown path and shows the French 404', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Desktop FR / EN links');
  await page.goto('/en/nope');
  await page.getByRole('group', { name: 'Language' }).getByRole('link', { name: 'FR' }).click();
  await expect(page).toHaveURL('/fr/nope');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(COPY.fr.heading);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test('the metro line, per breakpoint, as on the boards', async ({ page, isMobile }) => {
  await page.goto('/en/nope');
  await page.evaluate(() => document.fonts.ready);
  const nav = await box(stops(page));
  const dots = await Promise.all(
    (await stops(page).getByRole('link').all()).map((link) => box(link.locator('span').first())),
  );
  const here = await box(stops(page).getByText(COPY.en.youAreHere));
  const cta = await box(page.getByRole('link', { name: COPY.en.keepRunning }));

  if (isMobile) {
    expect(dots.map((dot) => [dot.x, dot.width])).toEqual([
      [16, 24],
      [16, 24],
      [16, 24],
    ]);
    expect(dots.map((dot) => dot.y - nav.y)).toEqual([14, 76, 138]);
    expect(here.x).toBe(16 + 24 + 18);
    expect([cta.x, cta.width, cta.height]).toEqual([16, 358, 56]);
    expect(cta.y).toBe(nav.y + nav.height + 36);
  } else {
    // Stop centers at 8%, 34% and 60% of the line; "You are here" at 86%.
    const centers = dots.map((dot) => dot.x + dot.width / 2 - nav.x);
    expect(centers.map((x) => Math.round((x / nav.width) * 100))).toEqual([8, 34, 60]);
    expect(dots.map((dot) => [dot.y, dot.width])).toEqual([
      [nav.y, 28],
      [nav.y, 28],
      [nav.y, 28],
    ]);
    expect(Math.round(((here.x + here.width / 2 - nav.x) / nav.width) * 100)).toBe(86);
    expect([nav.x, nav.width, nav.height]).toEqual([112, 1216, 90]);
    expect([cta.x, cta.height]).toEqual([112, 52]);
    expect(cta.y).toBe(nav.y + nav.height + 56 - 36);
  }
});

test('a stop turns signal on hover', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Hover needs a mouse');
  await page.goto('/en/nope');
  const stop = stops(page).getByRole('link', { name: 'Projects' });
  await stop.hover();
  await expect(stop).toHaveCSS('color', SIGNAL);
  await expect(stop.locator('span').first()).toHaveCSS('background-color', SIGNAL);
});

test('everything stops moving under reduced motion', async ({ page }) => {
  await page.goto('/en/nope');
  expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/nope');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});
