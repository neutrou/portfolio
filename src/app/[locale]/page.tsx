import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { Hero } from '@/features/home/hero';
import { localeParam } from '@/i18n/locale-param';
import { buildMetadata } from '@/lib/metadata';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const locale = await localeParam(params);
  return buildMetadata({ locale, path: '' });
}

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const locale = await localeParam(params);
  return (
    <>
      <Header locale={locale} current="home" />
      {/* The hero, vertically centered in the space between header and footer. */}
      <main
        id="main"
        tabIndex={-1}
        className="max-w-page mx-auto flex w-full flex-1 flex-col justify-center px-4 pt-5 pb-8 md:px-8 md:pt-6 md:pb-14"
      >
        <Hero locale={locale} />
      </main>
      {/* Same footer as Projects: no top border. */}
      <Footer locale={locale} border={false} />
    </>
  );
}
