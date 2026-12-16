import 'server-only';
import type { Metadata, ResolvedMetadata } from 'next';
import { env } from '@/config/env';
import { site } from '@/config/site';
import { defaultLocale, type Locale, locales } from '@/i18n/config';

export const pagePaths = ['', '/projects', '/about'] as const;

type PagePath = (typeof pagePaths)[number];

export const rootMetadata = {
  metadataBase: env.siteUrl,
  title: { default: site.name, template: `%s · ${site.name}` },
} satisfies Metadata;

const pageUrl = (locale: Locale, path: PagePath) => new URL(`/${locale}${path}`, env.siteUrl).href;

export function pageAlternates(locale: Locale, path: PagePath) {
  return {
    canonical: pageUrl(locale, path),
    languages: {
      ...Object.fromEntries(locales.map((target) => [target, pageUrl(target, path)])),
      'x-default': pageUrl(defaultLocale, path),
    },
  };
}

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
  const alternates = pageAlternates(locale, path);
  return {
    ...(title !== undefined && { title }),
    description,
    alternates,
    openGraph: {
      type: 'website',
      siteName: site.name,
      url: alternates.canonical,
      locale: openGraphLocales[locale],
      alternateLocale: locales
        .filter((target) => target !== locale)
        .map((target) => openGraphLocales[target]),
      images: inherited.openGraph?.images,
    },
    twitter: { card: 'summary_large_image', images: inherited.twitter?.images },
  };
}
