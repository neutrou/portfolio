/**
 * TS mirror of the color tokens in tokens.css, for places that can't read CSS
 * variables (next/og, the web manifest). tokens.test.ts keeps it identical to
 * tokens.css: change both together.
 */
export const colors = {
  bg: '#0a0b10',
  surface: '#10121a',
  'surface-2': '#151823',
  'surface-3': '#181b26',
  'surface-disabled': '#12141c',
  hud: '#0d0f15',

  line: '#2a2e3d',
  'line-subtle': '#1e2130',
  'line-strong': '#4a5068',

  fg: '#e8e6e3',
  'fg-muted': '#b4b9c7',
  'fg-hover': '#c9cdd8',
  'fg-subtle': '#9096a8',
  'fg-disabled': '#7a8094',
  'fg-faint': '#5a6075',

  accent: '#f5e50a',
  'accent-hover': '#fff25a',
  'accent-active': '#d9cb08',
  'accent-muted': '#d8cc4a',

  signal: '#2de2e6',
  'signal-muted': '#7ccfd2',
  'signal-hover': '#102d32',
  'signal-active': '#123f43',

  alert: '#ff4d6d',
} as const;

export type ColorToken = keyof typeof colors;
