// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readFontMetrics } from './font-metrics';

const font = (file: string) =>
  readFontMetrics(readFileSync(join(process.cwd(), 'assets/fonts', file)));

// Expected values read from the same files with fontTools.
describe('readFontMetrics', () => {
  const bold = font('ChakraPetch-Bold.ttf');

  it.each([
    ['T', '.', -0.105], // class pairs
    ['Y', 'O', -0.03],
    ['O', 'J', -0.01],
    ['C', 'T', -0.005],
    ['A', 'T', -0.09], // an individual pair
    ['0', '.', -0.02], // an individual pair, in the first lookup
    ['R', 'O', 0],
    ['P', 'R', 0],
    ['Y', ' ', 0],
  ])('kerning %s%s: %s em', (left, right, em) => {
    expect(bold.kerning(left, right)).toBeCloseTo(em, 6);
  });

  it('kerns the semibold its own way', () => {
    const semiBold = font('ChakraPetch-SemiBold.ttf');
    expect(semiBold.kerning('V', 'i')).toBeCloseTo(-0.03, 6);
    expect(semiBold.kerning('r', 'a')).toBeCloseTo(-0.025, 6);
  });

  it('reads advances', () => {
    expect(bold.advance(' ')).toBeCloseTo(0.272, 6);
    expect(bold.advance('0')).toBeCloseTo(0.652, 6);
    expect(font('ChakraPetch-SemiBold.ttf').advance(' ')).toBeCloseTo(0.263, 6);
  });

  it('a character outside the font has no kerning', () => {
    expect(bold.kerning('T', '中')).toBe(0);
  });

  it('a font without a kern feature kerns nothing', () => {
    const mono = font('JetBrainsMono-Regular.ttf');
    expect(mono.kerning('T', '.')).toBe(0);
    expect(mono.advance('0')).toBeCloseTo(0.6, 6);
  });
});
