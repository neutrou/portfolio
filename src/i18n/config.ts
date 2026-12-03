/** Every locale the site is built in. Both are URL-prefixed (/en/…, /fr/…). */
export const locales = ['en', 'fr'] as const;

export type Locale = (typeof locales)[number];

/** Used when neither the NEXT_LOCALE cookie nor Accept-Language picks a locale. */
export const defaultLocale: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}
