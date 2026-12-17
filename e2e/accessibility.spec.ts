import type { Page } from '@playwright/test';
import { site } from '@/config/site';
import { expect, test } from './fixtures';

const header = (isMobile: boolean) => [
  'Skip to content',
  isMobile ? 'Home' : 'Victor Algranti',
  'Home',
  'Projects',
  'About',
  ...(isMobile ? ['Language: English'] : ['FR Français', 'EN English']),
];
const footer = ['GitHub', 'LinkedIn', 'Email'];

const tabStops = [
  { path: '/en', stops: ['Open to work', 'See my work', "Let's talk"] },
  {
    path: '/en/about',
    stops: [
      "Let's talk",
      ...(site.cv.en ? ['Download CV'] : []),
      'TypeScript, my daily driver',
      'C#, a core language',
      'Angular, my main frontend framework',
      '.NET, my go-to backend',
      'Docker, used on every project',
      'PostgreSQL, my default database',
      'victoralgranti@icloud.com',
      'Copy address',
      'Write an email',
      '01 LinkedIn /in/victor-algranti',
      '02 GitHub @neutrou',
      '03 Grab a coffee In person · Luxembourg',
    ],
  },
];

/* The focused element's accessible name, its focus ring, and whether any of it is hidden
   by the sticky header or the window's edges; null once focus has left the page. */
async function focusedStop(page: Page) {
  const focused = page.locator(':focus');
  if ((await focused.count()) === 0) return null;
  const name = (await focused.ariaSnapshot()).match(/"([^"]*)"/)?.[1];
  const state = await focused.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    const header = document.querySelector('header');
    const coveredUpTo =
      header && !header.contains(element) && !element.matches('[href="#main"]')
        ? header.getBoundingClientRect().bottom
        : 0;
    return {
      ring: getComputedStyle(element).outlineStyle,
      hidden: Math.round(top) < coveredUpTo || Math.round(bottom) > window.innerHeight,
    };
  });
  return { name, ...state };
}

test.describe('keyboard', () => {
  for (const { path, stops } of tabStops) {
    test(`${path}: Tab goes through every control in order, and back, each with its ring and in view`, async ({
      page,
      isMobile,
    }) => {
      // Short enough for the page to scroll under the sticky header.
      await page.setViewportSize({ width: isMobile ? 390 : 1440, height: 500 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const expected = [...header(isMobile), ...stops, ...footer].map((name) => ({
        name,
        ring: 'solid',
        hidden: false,
      }));

      const forward = [];
      const backward = [];
      for (const _ of expected) {
        await page.keyboard.press('Tab');
        forward.push(await focusedStop(page));
      }
      expect(forward).toEqual(expected);

      await page.keyboard.press('Tab');
      expect(await focusedStop(page)).toBeNull();

      for (const _ of expected) {
        await page.keyboard.press('Shift+Tab');
        backward.push(await focusedStop(page));
      }
      expect(backward).toEqual(expected.toReversed());
    });
  }
});

test.describe('reduced motion', () => {
  for (const locale of ['en', 'fr']) {
    for (const path of ['', '/projects', '/about', '/nope', '/kit']) {
      test(`/${locale}${path}: nothing moves`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(`/${locale}${path}`);
        await page.waitForLoadState('networkidle');
        expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
      });
    }
  }
});
