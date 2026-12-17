import type { Metadata } from 'next';
import { locale as rootLocale } from 'next/root-params';
import { NotFoundPage } from '@/features/not-found/not-found-page';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

/*
 * For a page's own notFound() (the kit in production). Unknown URLs never get
 * here: the proxy sends them to the prerendered [locale]/404.
 * not-found.tsx receives no params: the locale comes from the root layout's segment.
 */
async function notFoundLocale() {
  const value = await rootLocale();
  if (!isLocale(value)) throw new Error(`no 404 page for the locale "${value}"`);
  return value;
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await notFoundLocale()).notFound.pageTitle };
}

export default async function NotFound() {
  return <NotFoundPage locale={await notFoundLocale()} />;
}
