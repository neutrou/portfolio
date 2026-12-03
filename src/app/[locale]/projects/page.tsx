import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';
import { buildMetadata } from '@/lib/metadata';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/projects'>): Promise<Metadata> {
  const locale = await localeParam(params);
  return buildMetadata({ locale, path: '/projects', title: getDictionary(locale).nav.projects });
}

/** Placeholder until the Projects page is built. */
export default async function Projects({ params }: PageProps<'/[locale]/projects'>) {
  const locale = await localeParam(params);
  return (
    <>
      <Header locale={locale} current="projects" />
      <main id="main" tabIndex={-1} className="flex-1">
        {getDictionary(locale).nav.projects}
      </main>
      <Footer locale={locale} border={false} />
    </>
  );
}
