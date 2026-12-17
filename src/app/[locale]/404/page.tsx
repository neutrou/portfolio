import type { Metadata } from 'next';
import { NotFoundPage } from '@/features/not-found/not-found-page';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';

/*
 * The proxy rewrites every unknown URL under a locale here, with a 404 status.
 * Prerendered, unlike not-found.tsx, so the page is in the HTML.
 */

export async function generateMetadata({ params }: PageProps<'/[locale]/404'>): Promise<Metadata> {
  const locale = await localeParam(params);
  return { title: getDictionary(locale).notFound.pageTitle, robots: { index: false } };
}

export default async function NotFoundRoute({ params }: PageProps<'/[locale]/404'>) {
  return <NotFoundPage locale={await localeParam(params)} />;
}
