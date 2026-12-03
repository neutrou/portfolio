import { notFound } from 'next/navigation';
import { isLocale, locales } from '@/i18n/config';
import { fontVariables } from '../fonts';
import '../globals.css';

export const metadata = {
  title: 'Victor Algranti',
};

/** Every page is prebuilt once per locale; any other first segment is a 404. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
