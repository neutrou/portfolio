import { describe, expect, it } from 'vitest';
import { defaultLocale, isLocale, locales } from './config';

describe('i18n config', () => {
  it('builds English and French, English by default', () => {
    expect(locales).toEqual(['en', 'fr']);
    expect(defaultLocale).toBe('en');
  });

  it.each(['en', 'fr'])('accepts %s', (value) => {
    expect(isLocale(value)).toBe(true);
  });

  it.each([['de'], ['EN'], ['en-US'], [''], [undefined], [42]])('rejects %j', (value) => {
    expect(isLocale(value)).toBe(false);
  });
});
