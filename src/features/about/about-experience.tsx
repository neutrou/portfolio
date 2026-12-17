import { Highlight } from '@/components/ui/highlight';
import { SectionHeader } from '@/components/ui/section-header';
import { experience } from '@/content';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

const CAPTION_LINE = 'font-mono text-11 text-fg-subtle uppercase tracking-6';

const formatMonth = (month: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale, {
    month: '2-digit',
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
            className="border-line-subtle flex flex-col gap-1.5 border-b py-5 md:flex-row md:flex-wrap md:items-baseline md:gap-x-3 md:gap-y-3 md:py-5.5 md:last:border-b-0"
          >
            <span className="text-12 text-fg-subtle md:text-13 font-mono md:flex-[0_0_160px]">
              {`${formatMonth(entry.start, locale)} - ${entry.end ? formatMonth(entry.end, locale) : t.present}`}
            </span>
            <div className="flex min-w-0 flex-col gap-1.5 md:flex-[1_1_360px]">
              <h3 className="font-display text-20 md:text-22 font-semibold">
                {entry.role[locale]}{' '}
                <span className="text-fg-subtle">{`· ${entry.org[locale]}`}</span>
              </h3>
              <p className="text-15 text-fg-muted leading-[1.6] md:max-w-[92ch]">
                <Highlight text={entry.summary[locale]} highlightClassName="whitespace-nowrap" />
              </p>
              {entry.quote && (
                <figure className="border-line bg-surface mt-3 flex flex-col border md:mt-4 md:max-w-225.5 md:flex-row md:flex-wrap">
                  <div className="flex flex-col gap-2.5 p-5 md:flex-[1_1_460px] md:flex-row md:gap-4 md:py-6">
                    <span
                      aria-hidden="true"
                      className="font-display text-signal text-44 md:text-52 h-4.5 flex-none leading-[0.6] font-bold md:h-auto md:leading-[0.8]"
                    >
                      “
                    </span>
                    <div className="flex flex-col gap-2.5">
                      <blockquote className="font-display text-17 md:text-18 leading-[1.45] font-medium">
                        {entry.quote.text[locale]}
                      </blockquote>
                      {entry.quote.translationNote[locale] && (
                        <span className={CAPTION_LINE}>{entry.quote.translationNote[locale]}</span>
                      )}
                    </div>
                  </div>
                  <figcaption className="border-line flex flex-col gap-1 border-t px-5 pt-4 pb-4.5 md:flex-[0_1_261px] md:justify-end md:border-t-0 md:border-l md:py-6">
                    <span className="eyebrow text-11 text-signal mb-1 md:mb-auto">
                      {entry.quote.relation[locale]}
                    </span>
                    <span className="font-display text-16 font-semibold">{entry.quote.name}</span>
                    <span className={CAPTION_LINE}>
                      {`${entry.quote.role[locale]} · ${entry.quote.org[locale]}`}
                    </span>
                  </figcaption>
                </figure>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
