import { defaultLocale, isLocale, type Locale } from './config';

type LocaleSignals = {
  /** Value of the NEXT_LOCALE cookie, if any. */
  cookie?: string | undefined;
  /** Raw Accept-Language header, if any. */
  acceptLanguage?: string | null | undefined;
};

/**
 * The locale to send a visitor to when their URL has none:
 * their saved choice (cookie), else their browser's preference, else English.
 */
export function negotiateLocale({ cookie, acceptLanguage }: LocaleSignals): Locale {
  if (isLocale(cookie)) return cookie;
  return preferredLocale(acceptLanguage) ?? defaultLocale;
}

/**
 * The first supported language in an Accept-Language header, by quality.
 * Only the primary subtag counts (`fr-CA` → `fr`). Ranges with q=0 or an
 * unreadable q are skipped, and so is the `*` wildcard (it names no language).
 */
function preferredLocale(header: string | null | undefined): Locale | undefined {
  if (!header) return undefined;

  const ranges = header.split(',').map((range) => {
    const [tag = '', ...params] = range.split(';').map((part) => part.trim());
    const q = params.find((param) => /^q=/i.test(param));
    return {
      language: tag.toLowerCase().split('-')[0],
      quality: q === undefined ? 1 : Number(q.slice(2)),
    };
  });

  return ranges
    .filter(({ quality }) => quality > 0) // NaN > 0 is false
    .sort((a, b) => b.quality - a.quality) // stable: equal q keeps header order
    .map(({ language }) => language)
    .find(isLocale);
}
