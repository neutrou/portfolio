import { Header } from '@/components/layout/header';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';

/** Placeholder until the Projects page (steps 26–27). */
export default async function Projects({ params }: PageProps<'/[locale]/projects'>) {
  const locale = await localeParam(params);
  return (
    <>
      <Header locale={locale} current="projects" />
      <main>{getDictionary(locale).nav.projects}</main>
    </>
  );
}
