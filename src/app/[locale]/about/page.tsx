import { Header } from '@/components/layout/header';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';

/** Placeholder until the About page (steps 28–31). */
export default async function About({ params }: PageProps<'/[locale]/about'>) {
  const locale = await localeParam(params);
  return (
    <>
      <Header locale={locale} current="about" />
      <main>{getDictionary(locale).nav.about}</main>
    </>
  );
}
