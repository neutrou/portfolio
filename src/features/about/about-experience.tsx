import { Highlight } from '@/components/ui/highlight';
import { SectionHeader } from '@/components/ui/section-header';
import { experience } from '@/content';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

/* French month names are too long for the date column: "04/2026", not "avr. 2026". */
const MONTH_FORMAT = { en: 'short', fr: '2-digit' } as const satisfies Record<Locale, string>;

const formatMonth = (month: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale, {
    month: MONTH_FORMAT[locale],
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${month}-01T00:00:00Z`));

export function AboutExperience({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).about;

  return (
    <section
      aria-labelledby="exp-title"
      data-anchor="about-experience"
      className="border-line flex flex-col border-t pt-8 md:pt-12"
    >
      <SectionHeader
        index="04"
        label={t.experienceLabel}
        title={t.experienceTitle}
        titleId="exp-title"
        labelClassName="mb-4 md:mb-7"
        titleClassName="mb-2 text-28 md:mb-7 md:text-32"
      />
      <ul className="flex flex-col md:gap-2">
        {experience.map((entry) => (
          <li
            key={entry.id}
            data-anchor={`exp-${entry.id}`}
            className="border-line-subtle flex flex-col gap-1.5 border-b py-5 md:flex-row md:flex-wrap md:items-baseline md:gap-x-8 md:gap-y-3 md:py-5.5 md:last:border-b-0"
          >
            <span className="text-12 text-fg-subtle md:text-13 font-mono md:flex-[0_0_160px]">
              {`${formatMonth(entry.start, locale)} - ${entry.end ? formatMonth(entry.end, locale) : t.present}`}
            </span>
            <div className="flex min-w-0 flex-col gap-1.5 md:flex-[1_1_360px]">
              <h3 className="font-display text-20 md:text-22 font-semibold">
                {entry.role[locale]}{' '}
                <span className="text-fg-subtle">{`· ${entry.org[locale]}`}</span>
              </h3>
              <p className="text-15 text-fg-muted leading-[1.6] md:max-w-[72ch]">
                <Highlight text={entry.summary[locale]} highlightClassName="whitespace-nowrap" />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
