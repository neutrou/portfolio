import { Header } from '@/components/layout/header';
import { localeParam } from '@/i18n/locale-param';

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const locale = await localeParam(params);
  return (
    <>
      <Header locale={locale} current="home" />
      <main>Victor Algranti</main>
    </>
  );
}
