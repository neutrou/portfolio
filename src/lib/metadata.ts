import 'server-only';
import type { Metadata } from 'next';
import { env } from '@/config/env';
import { site } from '@/config/site';
import { defaultLocale, type Locale, locales } from '@/i18n/config';

type PagePath = '' | '/projects' | '/about';

export const rootMetadata = {
  metadataBase: env.siteUrl,
  title: { default: site.name, template: `%s · ${site.name}` },
} satisfies Metadata;

type PageMetadata = {
  locale: Locale;
  path: PagePath;
  title?: string;
  description?: string;
};

export function buildMetadata({ locale, path, title, description }: PageMetadata): Metadata {
  const url = (target: Locale) => `/${target}${path}`;
  const languages = {
    ...Object.fromEntries(locales.map((target) => [target, url(target)])),
    'x-default': url(defaultLocale),
  };
  return {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    alternates: { canonical: url(locale), languages },
  };
}
