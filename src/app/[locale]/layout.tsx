import { SiteAnalytics } from '@/components/layout/site-analytics';
import { SkipLink } from '@/components/layout/skip-link';
import { env } from '@/config/env';
import { site } from '@/config/site';
import { locales } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';
import { rootMetadata } from '@/lib/metadata';
import { fontVariables } from '../fonts';
import '../globals.css';

export const metadata = rootMetadata;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const locale = await localeParam(params);
  const t = getDictionary(locale);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: env.siteUrl.href,
    jobTitle: t.home.kicker,
    sameAs: [site.socials.github.url, site.socials.linkedin.url],
    knowsLanguage: ['fr', 'en'],
    address: { '@type': 'PostalAddress', addressCountry: 'LU' },
    affiliation: { '@type': 'EducationalOrganization', name: '42 Luxembourg' },
  };

  return (
    <html lang={locale} className={fontVariables}>
      <body className="flex min-h-screen flex-col">
        <SkipLink label={t.skipLink} />
        {children}
        <SiteAnalytics />
        <script type="application/ld+json">{JSON.stringify(person)}</script>
      </body>
    </html>
  );
}
