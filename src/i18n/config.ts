/** Every locale the site is built in. Both are URL-prefixed (/en/…, /fr/…). */
export const locales = ['en', 'fr'] as const;

export type Locale = (typeof locales)[number];

/** Used when neither the NEXT_LOCALE cookie nor Accept-Language picks a locale. */
export const defaultLocale: Locale = 'en';

/** Each locale's name in its own language, for the switcher. */
export const localeNames: Record<Locale, string> = { en: 'English', fr: 'Français' };

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/**
 * Remembers the visitor's language choice. Written by the locale switcher,
 * read by the proxy when a URL has no locale (e.g. `/`).
 */
export const LOCALE_COOKIE = 'NEXT_LOCALE';
