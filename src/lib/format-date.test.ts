import { describe, expect, it } from 'vitest';
import { formatMonth } from './format-date';

describe('formatMonth', () => {
  it.each([
    ['2027-03', 'en', 'March 2027'],
    ['2027-03', 'fr', 'mars 2027'],
    ['2026-12', 'en', 'December 2026'],
    ['2026-01', 'fr', 'janvier 2026'],
  ])('%s in %s → %s', (month, locale, expected) => {
    expect(formatMonth(month, locale)).toBe(expected);
  });

  it('rejects a value that is not YYYY-MM', () => {
    expect(() => formatMonth('March 2027', 'en')).toThrow('YYYY-MM');
  });
});
