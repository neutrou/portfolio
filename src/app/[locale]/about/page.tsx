import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';

/** Placeholder until the About page is built. */
export default async function About({ params }: PageProps<'/[locale]/about'>) {
  const locale = await localeParam(params);
  return (
    <>
      <Header locale={locale} current="about" />
      <main id="main" tabIndex={-1} className="flex-1">
        {getDictionary(locale).nav.about}
      </main>
      <Footer locale={locale} />
    </>
  );
}
