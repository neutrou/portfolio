import type { Metadata } from 'next';
import { locale as rootLocale } from 'next/root-params';
import { NotFoundPage } from '@/features/not-found/not-found-page';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

/* not-found.tsx receives no params: the locale comes from the root layout's segment. */
async function notFoundLocale() {
  const value = await rootLocale();
  if (!isLocale(value)) throw new Error(`not-found rendered for unknown locale "${value}"`);
  return value;
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await notFoundLocale()).notFound.pageTitle };
}

export default async function NotFound() {
  return <NotFoundPage locale={await notFoundLocale()} />;
}
