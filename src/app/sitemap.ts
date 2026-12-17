import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/config';
import { pageAlternates, pagePaths } from '@/lib/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  return pagePaths.flatMap((path) =>
    locales.map((locale) => {
      const { canonical, languages } = pageAlternates(locale, path);
      return { url: canonical, alternates: { languages } };
    }),
  );
}
