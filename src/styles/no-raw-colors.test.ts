// @vitest-environment node
import { readdir, readFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Guard: colors come from design tokens only. A hex, rgb(), hsl()… literal in
 * source fails CI; use a token class (`bg-accent`, `border-signal/45`) instead.
 */

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Files allowed to hold raw color values (paths relative to src/). */
const ALLOWED = new Set([
  'styles/tokens.css', // the tokens themselves
  'styles/tokens.ts', // their mirror for next/og
  'features/not-found/skyline.tsx', // the 404 skyline illustration
]);
/** Tests hold colors as fixtures; next/og (opengraph-image) can't read CSS variables. */
const isAllowed = (path: string) =>
  ALLOWED.has(path) || /\.test\.tsx?$/.test(path) || /(^|\/)opengraph-image\.tsx$/.test(path);

const HEX = /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
/* A color function, unless it derives from a token (`rgb(from var(--color-…) …)`). */
const COLOR_FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\((?!\s*from\s+var\(--color-)/gi;

function findRawColors(source: string): string[] {
  return [...source.matchAll(HEX), ...source.matchAll(COLOR_FUNCTION)].map(([match]) => match);
}

async function sourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile() && /\.(tsx?|css)$/.test(entry.name))
    .map((entry) => relative(srcDir, resolve(entry.parentPath, entry.name)));
}

describe('findRawColors', () => {
  it.each([
    ['<div className="bg-[#fff]" />', ['#fff']],
    ["style={{ color: '#F5E50A' }}", ['#F5E50A']],
    ['border-color: #2a2e3d80;', ['#2a2e3d80']],
    ['background: rgba(10, 11, 16, 0.88);', ['rgba(']],
    ['color: oklch(0.9 0.2 100);', ['oklch(']],
    ['color: rgb(from #fff r g b / 50%);', ['#fff', 'rgb(']],
  ])('flags %s', (source, expected) => {
    expect(findRawColors(source)).toEqual(expected);
  });

  it.each([
    '<a href="#main">Skip</a>',
    '<a href="#contact">',
    'it&#039;s',
    'className="bg-accent border-signal/45"',
    'const label = format(date);',
    'color: rgb(from var(--color-fg-subtle) r g b / 50%);',
  ])('ignores %s', (source) => {
    expect(findRawColors(source)).toEqual([]);
  });
});

describe('source files', () => {
  it('contain no raw colors outside the allowed files', async () => {
    const offenders: string[] = [];
    for (const path of await sourceFiles(srcDir)) {
      if (isAllowed(path)) continue;
      const found = findRawColors(await readFile(resolve(srcDir, path), 'utf8'));
      if (found.length > 0) offenders.push(`${path}: ${found.join(', ')}`);
    }
    expect(offenders, 'use a token from src/styles/tokens.css instead').toEqual([]);
  });
});
