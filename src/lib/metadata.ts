import 'server-only';
import type { Metadata } from 'next';
import { env } from '@/config/env';
import { site } from '@/config/site';
import { defaultLocale, type Locale, locales } from '@/i18n/config';

/** A page that exists in every locale: its path after the locale ('' is home). */
export type PagePath = '' | '/projects' | '/about';

/** Site-wide metadata, set once in the root layout. */
export const rootMetadata = {
  metadataBase: env.siteUrl,
  // Pages without a title (Home) get the name alone.
  title: { default: site.name, template: `%s · ${site.name}` },
} satisfies Metadata;

type PageMetadata = {
  locale: Locale;
  path: PagePath;
  /** Fills the template ("Projects · Victor Algranti"); none = the name alone. */
  title?: string;
  description?: string;
};

/**
 * A page's metadata: its title, its canonical URL, and the same page in every
 * locale as hreflang alternates (x-default is the English one). Paths are
 * resolved against `metadataBase`, so the tags carry absolute URLs.
 */
export function buildMetadata({ locale, path, title, description }: PageMetadata): Metadata {
  const url = (target: Locale) => `/${target}${path}`;
  const languages: Record<Locale | 'x-default', string> = {
    ...(Object.fromEntries(locales.map((target) => [target, url(target)])) as Record<
      Locale,
      string
    >),
    'x-default': url(defaultLocale),
  };
  return {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    alternates: { canonical: url(locale), languages },
  };
}
