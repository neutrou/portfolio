import { defaultLocale, isLocale, type Locale } from './config';

type LocaleSignals = {
  localeCookie?: string | undefined;
  acceptLanguageHeader?: string | null | undefined;
};

export function negotiateLocale({ localeCookie, acceptLanguageHeader }: LocaleSignals): Locale {
  if (isLocale(localeCookie)) return localeCookie;
  return preferredLocale(acceptLanguageHeader) ?? defaultLocale;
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
