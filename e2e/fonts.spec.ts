import { expect, test } from './fixtures';

/** CSS variable set by next/font on <html> → family that must load from it. */
const FONTS = [
  { variable: '--font-chakra-petch', family: 'Chakra Petch', weights: ['600', '700'] },
  { variable: '--font-inter', family: 'Inter', weights: ['400'] },
  { variable: '--font-jetbrains-mono', family: 'JetBrains Mono', weights: ['400'] },
] as const;

const GOOGLE_HOSTS = /fonts\.(googleapis|gstatic)\.com/;

test('fonts are self-hosted, preloaded selectively, and have metric-matched fallbacks', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));

  await page.goto('/en');

  const preloads = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  // Chakra Petch 600 + 700 and Inter (variable). JetBrains Mono is not preloaded.
  expect(preloads).toHaveLength(3);
  for (const href of preloads) {
    expect(href).toMatch(/^\/_next\/static\/media\/.+\.woff2$/);
  }

  for (const { variable, family, weights } of FONTS) {
    const stack = await page.evaluate(
      (name) => getComputedStyle(document.documentElement).getPropertyValue(name),
      variable,
    );
    expect(stack, `${variable} is defined on <html>`).toContain(family);

    // The metric-matched fallback (src/styles/font-fallbacks.css) comes right
    // after the web font, and its @font-face is registered and resized.
    const fallback = `${family} Fallback`;
    const families = stack.split(',').map((name) => name.trim().replace(/^["']|["']$/g, ''));
    expect(families.slice(0, 2)).toEqual([family, fallback]);
    const sizeAdjust = await page.evaluate((name) => {
      for (const sheet of document.styleSheets) {
        for (const rule of sheet.cssRules) {
          const ruleFamily =
            rule instanceof CSSFontFaceRule && rule.style.getPropertyValue('font-family');
          if (ruleFamily && ruleFamily.replace(/["']/g, '') === name) {
            return rule.style.getPropertyValue('size-adjust');
          }
        }
      }
      return undefined;
    }, fallback);
    expect(sizeAdjust, `${fallback} @font-face`).toMatch(/^\d+(\.\d+)?%$/);
    expect(sizeAdjust).not.toBe('100%');

    for (const weight of weights) {
      const loaded = await page.evaluate(
        // Only the web font: the fallback's local("Arial") is absent on some
        // Linux machines, which would reject the whole load().
        async ({ weight, family }) => {
          const faces = await document.fonts.load(`${weight} 16px "${family}"`, 'Aa');
          return faces.filter((face) => face.status === 'loaded').length;
        },
        { weight, family },
      );
      expect(loaded, `${family} ${weight} loads`).toBeGreaterThan(0);
    }
  }

  const fontFiles = requests.filter((url) => /\.woff2(\?|$)/.test(url));
  expect(fontFiles.length).toBeGreaterThan(0);
  for (const url of fontFiles) {
    expect(new URL(url).pathname).toMatch(/^\/_next\/static\/media\//);
  }
  expect(requests.filter((url) => GOOGLE_HOSTS.test(url))).toEqual([]);
});
