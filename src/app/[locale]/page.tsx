import type { Metadata, ResolvingMetadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { Hero } from '@/features/home/hero';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';
import { buildMetadata } from '@/lib/metadata';

export async function generateMetadata(
  { params }: PageProps<'/[locale]'>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const locale = await localeParam(params);
  return buildMetadata({
    locale,
    path: '',
    description: getDictionary(locale).metaDescriptions.home,
    inherited: await parent,
  });
}

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const locale = await localeParam(params);
  return (
    <>
      <Header locale={locale} currentPage="home" />
      <main
        id="main"
        tabIndex={-1}
        className="max-w-page mx-auto flex w-full flex-1 flex-col justify-center px-4 pt-5 pb-8 md:px-8 md:pt-6 md:pb-14"
      >
        <Hero locale={locale} />
      </main>
      <Footer locale={locale} topBorder={false} />
    </>
  );
}
