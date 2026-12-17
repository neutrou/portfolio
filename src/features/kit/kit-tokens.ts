import { type ColorToken, colors } from '@/styles/tokens';

/*
 * What the kit displays. Class names are written out in full so Tailwind
 * generates them (it can't see classes built at runtime). kit-tokens.test.ts
 * checks these lists cover every token in tokens.css, so a new token can't be
 * forgotten here.
 */

type Swatch = { token: ColorToken; className: string; hex: string };

const swatch = (token: ColorToken, className: string): Swatch => ({
  token,
  className,
  hex: colors[token],
});

export const colorGroups: { title: string; swatches: Swatch[] }[] = [
  {
    title: 'Background & surfaces',
    swatches: [
      swatch('bg', 'bg-bg'),
      swatch('surface', 'bg-surface'),
      swatch('surface-2', 'bg-surface-2'),
      swatch('surface-3', 'bg-surface-3'),
      swatch('surface-disabled', 'bg-surface-disabled'),
      swatch('hud', 'bg-hud'),
    ],
  },
  {
    title: 'Lines',
    swatches: [
      swatch('line', 'bg-line'),
      swatch('line-subtle', 'bg-line-subtle'),
      swatch('line-strong', 'bg-line-strong'),
    ],
  },
  {
    title: 'Text',
    swatches: [
      swatch('fg', 'bg-fg'),
      swatch('fg-muted', 'bg-fg-muted'),
      swatch('fg-hover', 'bg-fg-hover'),
      swatch('fg-subtle', 'bg-fg-subtle'),
      swatch('fg-disabled', 'bg-fg-disabled'),
      swatch('fg-faint', 'bg-fg-faint'),
    ],
  },
  {
    title: 'Accent',
    swatches: [
      swatch('accent', 'bg-accent'),
      swatch('accent-hover', 'bg-accent-hover'),
      swatch('accent-active', 'bg-accent-active'),
      swatch('accent-muted', 'bg-accent-muted'),
    ],
  },
  {
    title: 'Signal',
    swatches: [
      swatch('signal', 'bg-signal'),
      swatch('signal-muted', 'bg-signal-muted'),
      swatch('signal-hover', 'bg-signal-hover'),
      swatch('signal-active', 'bg-signal-active'),
    ],
  },
  {
    title: 'Alert',
    swatches: [swatch('alert', 'bg-alert')],
  },
];

export const fontFamilies = [
  {
    className: 'font-display',
    name: 'Chakra Petch',
    role: 'Headings, buttons, nav',
    weights: [
      { className: 'font-semibold', label: '600' },
      { className: 'font-bold', label: '700' },
    ],
  },
  {
    className: 'font-sans',
    name: 'Inter',
    role: 'Body text (variable)',
    weights: [{ className: 'font-normal', label: '400' }],
  },
  {
    className: 'font-mono',
    name: 'JetBrains Mono',
    role: 'Eyebrows, labels, HUD (variable)',
    weights: [{ className: 'font-normal', label: '400' }],
  },
] as const;

export const textSizes = [
  { className: 'text-10', px: 10 },
  { className: 'text-11', px: 11 },
  { className: 'text-12', px: 12 },
  { className: 'text-13', px: 13 },
  { className: 'text-14', px: 14 },
  { className: 'text-15', px: 15 },
  { className: 'text-16', px: 16 },
  { className: 'text-17', px: 17 },
  { className: 'text-18', px: 18 },
  { className: 'text-20', px: 20 },
  { className: 'text-22', px: 22 },
  { className: 'text-24', px: 24 },
  { className: 'text-26', px: 26 },
  { className: 'text-28', px: 28 },
  { className: 'text-30', px: 30 },
  { className: 'text-32', px: 32 },
  { className: 'text-34', px: 34 },
  { className: 'text-36', px: 36 },
  { className: 'text-42', px: 42 },
  { className: 'text-44', px: 44 },
  { className: 'text-46', px: 46 },
  { className: 'text-48', px: 48 },
  { className: 'text-52', px: 52 },
  { className: 'text-56', px: 56 },
  { className: 'text-62', px: 62 },
] as const;

export const trackings = [
  { className: 'tracking-tight', value: '-0.01em' },
  { className: 'tracking-2', value: '0.02em' },
  { className: 'tracking-4', value: '0.04em' },
  { className: 'tracking-6', value: '0.06em' },
  { className: 'tracking-8', value: '0.08em' },
  { className: 'tracking-10', value: '0.1em' },
] as const;

export const animations = [
  { className: 'animate-pulse-ring', value: '2s, ease', demoShape: 'dot' },
  { className: 'animate-spin-5', value: '5s, clockwise', demoShape: 'square' },
  { className: 'animate-spin-8', value: '8s, clockwise', demoShape: 'square' },
  { className: 'animate-spin-10', value: '10s, clockwise', demoShape: 'square' },
  { className: 'animate-spin-30', value: '30s, clockwise', demoShape: 'square' },
  { className: 'animate-spin-40', value: '40s, clockwise', demoShape: 'square' },
  { className: 'animate-spin-60', value: '60s, clockwise', demoShape: 'square' },
  { className: 'animate-spin-reverse-12', value: '12s, counter-clockwise', demoShape: 'square' },
  { className: 'animate-spin-reverse-16', value: '16s, counter-clockwise', demoShape: 'square' },
  { className: 'animate-spin-reverse-24', value: '24s, counter-clockwise', demoShape: 'square' },
  { className: 'animate-spin-reverse-30', value: '30s, counter-clockwise', demoShape: 'square' },
  { className: 'animate-hud-pulse', value: '2.4s, ease-in-out', demoShape: 'square' },
  { className: 'animate-blink', value: '1.2s, steps(2)', demoShape: 'glyph' },
  { className: 'animate-shot-in', value: '0.18s, ease-out, once (fade in)', demoShape: 'square' },
  { className: 'animate-blink-track', value: '1.1s, steps(2)', demoShape: 'glyph' },
  { className: 'animate-holo', value: '4s, ease-in-out (flicker)', demoShape: 'square' },
  { className: 'animate-beacon-1', value: '1.6s, steps(1)', demoShape: 'dot' },
  { className: 'animate-beacon-2', value: '2.1s, steps(1), 0.4s delay', demoShape: 'dot' },
  { className: 'animate-beacon-3', value: '2.7s, steps(1), 0.9s delay', demoShape: 'dot' },
] as const;
