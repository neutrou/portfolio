// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'tailwindcss';
import { beforeAll, describe, expect, it } from 'vitest';
import { colors } from './tokens';

const stylesDir = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

async function loadStylesheet(id: string, base: string) {
  const path = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : resolve(base, id);
  return { path, base: dirname(path), content: await readFile(path, 'utf8') };
}

describe('tokens.ts mirrors tokens.css', () => {
  it('has exactly the same color tokens and values', async () => {
    const css = await readFile(resolve(stylesDir, 'tokens.css'), 'utf8');
    const fromCss = Object.fromEntries(
      [...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{3,8})\s*;/gi)].map(([, name, value]) => [
        name,
        value?.toLowerCase(),
      ]),
    );
    expect(Object.keys(fromCss).length).toBeGreaterThan(0);
    expect(colors).toEqual(fromCss);
  });
});

describe('Tailwind compiles only design tokens', () => {
  let build: (candidates: string[]) => string;

  beforeAll(async () => {
    const compiler = await compile('@import "tailwindcss";\n@import "./tokens.css";', {
      base: stylesDir,
      loadStylesheet,
    });
    build = (candidates) => compiler.build(candidates);
  });

  const compiles = (candidate: string) => {
    const selector = `.${candidate.replace(/[/.]/g, '\\$&')}`;
    return build([candidate]).includes(`${selector} {`);
  };

  it.each([
    'bg-bg',
    'bg-accent',
    'bg-surface-disabled',
    'text-fg-muted',
    'border-line-strong',
    'bg-signal/8',
    'bg-transparent',
    'font-display',
    'font-sans',
    'font-mono',
    'text-13',
    'tracking-10',
    'tracking-tight',
    'max-w-page',
    'animate-pulse-ring',
    'animate-spin-60',
    'animate-spin-reverse-12',
    'animate-blink',
  ])('compiles %s', (candidate) => {
    expect(compiles(candidate)).toBe(true);
  });

  it.each([
    'bg-red-500',
    'text-white',
    'bg-black',
    'text-sm',
    'text-base',
    'font-serif',
    'tracking-wide',
    'leading-relaxed',
    'animate-bounce',
    'animate-spin',
  ])('does not compile %s (Tailwind default, not in /design)', (candidate) => {
    expect(compiles(candidate)).toBe(false);
  });

  it('binds font families to the next/font variables', () => {
    const css = build(['font-display', 'font-sans', 'font-mono']);
    expect(css).toContain('font-family: var(--font-chakra-petch)');
    expect(css).toContain('font-family: var(--font-inter)');
    expect(css).toContain('font-family: var(--font-jetbrains-mono)');
  });
});
