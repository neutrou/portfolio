import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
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
      <main id="main" tabIndex={-1} className="flex-1">
        Victor Algranti
      </main>
      {/* Same footer as Projects: no top border. */}
      <Footer locale={locale} border={false} />
    </>
  );
}
