import { describe, expect, it } from 'vitest';
import { negotiateLocale } from './negotiate-locale';

describe('negotiateLocale', () => {
  it('falls back to English with no signal at all', () => {
    expect(negotiateLocale({})).toBe('en');
    expect(negotiateLocale({ acceptLanguageHeader: null })).toBe('en');
    expect(negotiateLocale({ acceptLanguageHeader: '' })).toBe('en');
  });

  describe('cookie', () => {
    it('wins over Accept-Language', () => {
      expect(negotiateLocale({ localeCookie: 'fr', acceptLanguageHeader: 'en-US,en;q=0.9' })).toBe(
        'fr',
      );
      expect(negotiateLocale({ localeCookie: 'en', acceptLanguageHeader: 'fr-FR,fr;q=0.9' })).toBe(
        'en',
      );
    });

    it.each(['de', 'FR', 'fr-FR', ''])('is ignored when it is not a locale (%j)', (cookie) => {
      expect(negotiateLocale({ localeCookie: cookie, acceptLanguageHeader: 'fr' })).toBe('fr');
      expect(negotiateLocale({ localeCookie: cookie })).toBe('en');
    });
  });

  describe('Accept-Language', () => {
    it.each([
      ['fr', 'fr'],
      ['fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7', 'fr'],
      ['en-GB,en;q=0.9,fr;q=0.8', 'en'],
      ['fr-CA', 'fr'],
      ['FR-be', 'fr'],
      ['de-DE,de;q=0.9,fr;q=0.8,en;q=0.7', 'fr'],
      ['de-DE,de;q=0.9,en;q=0.8,fr;q=0.7', 'en'],
      ['nl, fr ; q=0.5', 'fr'],
    ])('%j → %s', (acceptLanguage, expected) => {
      expect(negotiateLocale({ acceptLanguageHeader: acceptLanguage })).toBe(expected);
    });

    it('ranks by quality, not by position', () => {
      expect(negotiateLocale({ acceptLanguageHeader: 'en;q=0.3,fr;q=0.8' })).toBe('fr');
      expect(negotiateLocale({ acceptLanguageHeader: 'fr;Q=0.2,en' })).toBe('en');
    });

    it('keeps header order between equal qualities', () => {
      expect(negotiateLocale({ acceptLanguageHeader: 'fr;q=0.5,en;q=0.5' })).toBe('fr');
      expect(negotiateLocale({ acceptLanguageHeader: 'en;q=0.5,fr;q=0.5' })).toBe('en');
    });

    it('skips q=0 ("not acceptable") and unreadable qualities', () => {
      expect(negotiateLocale({ acceptLanguageHeader: 'fr;q=0,en;q=0.1' })).toBe('en');
      expect(negotiateLocale({ acceptLanguageHeader: 'fr;q=abc,en;q=0.1' })).toBe('en');
      expect(negotiateLocale({ acceptLanguageHeader: 'fr;q=0' })).toBe('en');
    });

    it('falls back to English when nothing is supported', () => {
      expect(negotiateLocale({ acceptLanguageHeader: 'de-DE,de;q=0.9,ja;q=0.8' })).toBe('en');
      expect(negotiateLocale({ acceptLanguageHeader: '*' })).toBe('en');
      expect(negotiateLocale({ acceptLanguageHeader: ',,;q=1' })).toBe('en');
    });
  });
});
