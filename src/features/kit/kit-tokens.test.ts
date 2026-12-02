// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { colors } from '@/styles/tokens';
import { animations, colorGroups, textSizes, trackings } from './kit-tokens';

const tokensCss = readFile(resolve(import.meta.dirname, '../../styles/tokens.css'), 'utf8');

/** Names of every `--<namespace>-<name>` token declared in tokens.css. */
async function tokenNames(namespace: string): Promise<string[]> {
  const pattern = new RegExp(`--${namespace}-([\\w-]+):`, 'g');
  return [...(await tokensCss).matchAll(pattern)].map(([, name]) => name ?? '');
}

describe('the kit shows every token', () => {
  it('colors: each token once, with its bg-* class and hex', () => {
    const swatches = colorGroups.flatMap((group) => group.swatches);
    expect(swatches.map((s) => s.token).sort()).toEqual(Object.keys(colors).sort());
    for (const { token, className, hex } of swatches) {
      expect(className).toBe(`bg-${token}`);
      expect(hex).toBe(colors[token]);
    }
  });

  it('text sizes', async () => {
    expect(textSizes.map((t) => t.className)).toEqual(
      (await tokenNames('text')).map((name) => `text-${name}`),
    );
    for (const { className, px } of textSizes) expect(className).toBe(`text-${px}`);
  });

  it('letter spacing', async () => {
    expect(trackings.map((t) => t.className)).toEqual(
      (await tokenNames('tracking')).map((name) => `tracking-${name}`),
    );
  });

  it('animations', async () => {
    expect(animations.map((a) => a.className)).toEqual(
      (await tokenNames('animate')).map((name) => `animate-${name}`),
    );
  });
});
