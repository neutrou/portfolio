import { SkipLink } from '@/components/layout/skip-link';
import { locales } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';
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
  const locale = await localeParam(params);

  return (
    <html lang={locale} className={fontVariables}>
      {/* The boards' page wrapper: full height, header / main / footer stacked. */}
      <body className="flex min-h-screen flex-col">
        <SkipLink label={getDictionary(locale).skipLink} />
        {children}
      </body>
    </html>
  );
}
