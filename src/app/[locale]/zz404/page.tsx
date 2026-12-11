import { NotFoundPage } from '@/features/not-found/not-found-page';
import { localeParam } from '@/i18n/locale-param';

export default async function Probe404({ params }: PageProps<'/[locale]/zz404'>) {
  return <NotFoundPage locale={await localeParam(params)} />;
}
