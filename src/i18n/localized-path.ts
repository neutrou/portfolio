import { isLocale, type Locale } from './config';

/**
 * The same page in another locale: `/en/about` → `/fr/about`, `/en` → `/fr`.
 * A path without a locale gets one (`/about` → `/fr/about`).
 */
export function localizedPath(pathname: string, locale: Locale): string {
  const [, first = '', ...rest] = pathname.split('/');
  const tail = isLocale(first) ? rest : [first, ...rest].filter(Boolean);
  return ['', locale, ...tail].join('/').replace(/\/$/, '') || `/${locale}`;
}
