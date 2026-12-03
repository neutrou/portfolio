import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isKitEnabled } from '@/features/kit/is-kit-enabled';
import { KitPage } from '@/features/kit/kit-page';
import { localeParam } from '@/i18n/locale-param';

export const metadata: Metadata = {
  title: 'Kit',
  robots: { index: false, follow: false },
};

export default async function Kit({ params }: PageProps<'/[locale]/kit'>) {
  if (!isKitEnabled()) notFound();
  return <KitPage locale={await localeParam(params)} />;
}
