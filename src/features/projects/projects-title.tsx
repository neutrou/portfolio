import type { ReactNode } from 'react';
import { Eyebrow } from '@/components/ui/eyebrow';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

type ProjectsTitleProps = {
  locale: Locale;
  filter?: ReactNode;
};

export function ProjectsTitle({ locale, filter }: ProjectsTitleProps) {
  const t = getDictionary(locale).projectsPage;

  return (
    <div
      className={cx(
        'flex flex-none flex-col gap-7',
        'md:flex-row md:flex-wrap md:items-end md:gap-x-10 md:gap-y-4 md:border-line md:border-b md:py-6',
      )}
    >
      <div className="flex flex-col gap-3.5 md:gap-2">
        <Eyebrow className="text-12">{t.kicker}</Eyebrow>
        <h1 className="font-display text-48 md:text-56 leading-[0.95] font-bold uppercase">
          {t.title}
        </h1>
      </div>
      {filter}
    </div>
  );
}
