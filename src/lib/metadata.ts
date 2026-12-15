import 'server-only';
import type { Metadata, ResolvedMetadata } from 'next';
import { env } from '@/config/env';
import { site } from '@/config/site';
import { defaultLocale, type Locale, locales } from '@/i18n/config';

type PagePath = '' | '/projects' | '/about';

export const rootMetadata = {
  metadataBase: env.siteUrl,
  title: { default: site.name, template: `%s · ${site.name}` },
} satisfies Metadata;

const openGraphLocales: Record<Locale, string> = { en: 'en_US', fr: 'fr_FR' };

type PageMetadata = {
  locale: Locale;
  path: PagePath;
  title?: string;
  description: string;
  /* What the parent segments resolved, for the [locale] share image. */
  inherited: Pick<ResolvedMetadata, 'openGraph' | 'twitter'>;
};

/*
 * A page's own `openGraph` / `twitter` replace its parents' whole objects,
 * image included, so the share image is carried over explicitly.
 */
export function buildMetadata({
  locale,
  path,
  title,
  description,
  inherited,
}: PageMetadata): Metadata {
  const url = (target: Locale) => `/${target}${path}`;
  const languages = {
    ...Object.fromEntries(locales.map((target) => [target, url(target)])),
    'x-default': url(defaultLocale),
  };
  return {
    ...(title !== undefined && { title }),
    description,
    alternates: { canonical: url(locale), languages },
    openGraph: {
      type: 'website',
      siteName: site.name,
      url: url(locale),
      locale: openGraphLocales[locale],
      alternateLocale: locales
        .filter((target) => target !== locale)
        .map((target) => openGraphLocales[target]),
      images: inherited.openGraph?.images,
    },
    twitter: { card: 'summary_large_image', images: inherited.twitter?.images },
  };
}
