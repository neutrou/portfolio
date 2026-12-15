import type { Metadata, ResolvingMetadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { AboutContact } from '@/features/about/about-contact';
import { AboutExperience } from '@/features/about/about-experience';
import { AboutIntro } from '@/features/about/about-intro';
import { AboutProcess } from '@/features/about/about-process';
import { AboutToolkit } from '@/features/about/about-toolkit';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';
import { buildMetadata } from '@/lib/metadata';

export async function generateMetadata(
  { params }: PageProps<'/[locale]/about'>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const locale = await localeParam(params);
  const dictionary = getDictionary(locale);
  return buildMetadata({
    locale,
    path: '/about',
    title: dictionary.nav.about,
    description: dictionary.metaDescriptions.about,
    inherited: await parent,
  });
}

export default async function About({ params }: PageProps<'/[locale]/about'>) {
  const locale = await localeParam(params);
  return (
    <>
      <Header locale={locale} currentPage="about" />
      <main
        id="main"
        tabIndex={-1}
        className="max-w-page mx-auto flex w-full flex-1 flex-col gap-14 px-4 pt-7 pb-16 md:gap-22 md:px-8 md:pt-10 md:pb-24"
      >
        <AboutIntro locale={locale} />
        <AboutProcess locale={locale} />
        <AboutToolkit locale={locale} />
        <AboutExperience locale={locale} />
        <AboutContact locale={locale} />
      </main>
      <Footer locale={locale} />
    </>
  );
}
