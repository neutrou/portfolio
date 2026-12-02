import { Chakra_Petch, Inter, JetBrains_Mono } from 'next/font/google';
import { cx } from '@/lib/cx';

/*
 * Self-hosted by next/font: files are downloaded at build time and served from
 * /_next/static/media, so the browser never contacts Google.
 *
 * `subsets` only decides what is *preloaded*: every subset still gets an
 * @font-face with a `unicode-range`, downloaded only if a page uses a glyph
 * from it. `latin` covers English and French in full (accents, œ, « », the
 * narrow no-break space), so preloading `latin-ext` too would fetch files no
 * page needs.
 *
 * `adjustFontFallback` is off because Turbopack ignores it: the metric-matched
 * "<Family> Fallback" faces are defined by hand in src/styles/font-fallbacks.css
 * and listed first in each `fallback` below.
 */

/** Display face (headings, buttons, nav). Not variable: load only the weights /design uses. */
export const chakraPetch = Chakra_Petch({
  weight: ['600', '700'],
  subsets: ['latin'],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Chakra Petch Fallback', 'sans-serif'],
  variable: '--font-chakra-petch',
});

/** Body text. Variable font: one file covers every weight. */
export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Inter Fallback', 'system-ui', 'sans-serif'],
  variable: '--font-inter',
});

/** Eyebrows, labels, HUD. Variable font. Not preloaded: it isn't used for the LCP text. */
export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['JetBrains Mono Fallback', 'monospace'],
  preload: false,
  variable: '--font-jetbrains-mono',
});

/** Classes that define the three `--font-*` CSS variables. Applied to <html>. */
export const fontVariables = cx(chakraPetch.variable, inter.variable, jetbrainsMono.variable);
