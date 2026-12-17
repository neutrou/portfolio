import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { site } from '@/config/site';
import { readFontMetrics } from '@/features/og-image/font-metrics';
import { OG_IMAGE_SIZE, OgImage } from '@/features/og-image/og-image';
import { locales } from '@/i18n/config';
import { localeParam } from '@/i18n/locale-param';

export const alt = site.name;
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

// The layout's params don't reach metadata routes: without these, the image is rendered per request.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// next/og can't use next/font: it reads TTF files, subset to Latin.
const font = (file: string) => readFile(join(process.cwd(), 'assets/fonts', file));

export default async function Image({ params }: PageProps<'/[locale]'>) {
  const locale = await localeParam(params);
  const [semiBold, bold, mono] = await Promise.all([
    font('ChakraPetch-SemiBold.ttf'),
    font('ChakraPetch-Bold.ttf'),
    font('JetBrainsMono-Regular.ttf'),
  ]);
  const metrics = { name: readFontMetrics(semiBold), headline: readFontMetrics(bold) };
  return new ImageResponse(<OgImage locale={locale} metrics={metrics} />, {
    ...OG_IMAGE_SIZE,
    fonts: [
      { name: 'Chakra Petch', data: semiBold, weight: 600 },
      { name: 'Chakra Petch', data: bold, weight: 700 },
      { name: 'JetBrains Mono', data: mono, weight: 400 },
    ],
  });
}
