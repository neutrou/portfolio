import { notFound } from 'next/navigation';
import { isLocale, type Locale } from './config';

/**
 * The `[locale]` route param as a Locale. Next types it as a plain string;
 * `dynamicParams = false` already 404s anything else, this narrows the type.
 */
export async function localeParam(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}
