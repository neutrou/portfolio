import { CornerBrackets } from '@/components/ui/corner-brackets';
import { Eyebrow } from '@/components/ui/eyebrow';
import { site } from '@/config/site';
import type { Availability } from '@/content/schemas/availability';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';
import { formatMonth } from '@/lib/format-date';

/*
 * The availability card in the About contact section, from the About boards
 * (desktop from md, mobile below). Open: signal at 6% over the page, pulsing
 * dot, Where / From / Languages (three columns from md, label/value rows on
 * mobile). Booked: accent at 5%, ring dot, Next opening / Reply within in two
 * columns at every size. Fills its container's width.
 */

type AvailabilityCardProps = {
  locale: Locale;
  /** Defaults to the site's availability switch. */
  availability?: Availability;
};

const CARD = cx(
  'relative flex flex-col border px-5 pt-5.5 pb-4.5 text-fg',
  'md:gap-4.5 md:px-6.5 md:pt-6.5 md:pb-5.5',
);
const STATUS = 'inline-flex items-center gap-2.5 text-11 md:text-12';
const HEADING = 'font-bold font-display text-30 uppercase leading-none md:text-34';
const MESSAGE = 'text-15 leading-[1.5] md:text-16';
const TERM = 'font-mono text-11 uppercase tracking-8';

export function AvailabilityCard({
  locale,
  availability = site.availability,
}: AvailabilityCardProps) {
  const t = getDictionary(locale).availability;

  if (availability.status === 'open') {
    const rows = [
      [t.open.where, availability.where[locale]],
      [t.open.from, availability.from[locale]],
      [t.open.languages, availability.languages[locale]],
    ] as const;
    return (
      <div className={cx(CARD, 'gap-4 border-signal/40 bg-signal/6')}>
        <CornerBrackets
          corners={['top-right']}
          color="signal"
          className="[--corner:18px] md:[--corner:22px]"
        />
        <Eyebrow tone="signal-muted" className={STATUS}>
          <span aria-hidden="true" className="bg-signal animate-pulse-ring size-2.5 rounded-full" />
          {t.open.status}
        </Eyebrow>
        <div className="flex flex-col gap-2">
          <h3 className={cx(HEADING, 'text-signal')}>{t.open.title}</h3>
          <p className={MESSAGE}>{availability.role[locale]}</p>
        </div>
        <dl className="border-signal/25 flex flex-col border-t md:grid md:grid-cols-3 md:gap-4 md:pt-4">
          {rows.map(([term, value]) => (
            <div
              key={term}
              className={cx(
                'border-signal/15 flex justify-between gap-3 border-b py-3',
                'last:border-b-0 last:pb-0',
                'md:flex-col md:justify-start md:gap-1.5 md:border-b-0 md:py-0',
              )}
            >
              <dt className={cx(TERM, 'text-signal-muted')}>{term}</dt>
              <dd className="text-15 text-right md:text-left md:leading-[1.4]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  const rows = [
    [t.booked.nextOpening, formatMonth(availability.nextOpening, locale)],
    [t.booked.replyWithin, availability.replyWithin[locale]],
  ] as const;
  return (
    <div className={cx(CARD, 'gap-4.5 border-accent/35 bg-accent/5')}>
      <CornerBrackets
        corners={['top-right']}
        color="accent"
        className="[--corner:18px] md:[--corner:22px]"
      />
      <Eyebrow tone="accent-muted" className={STATUS}>
        <span aria-hidden="true" className="border-accent size-2.5 rounded-full border" />
        {t.booked.status}
      </Eyebrow>
      <div className="flex flex-col gap-2">
        <h3 className={cx(HEADING, 'text-accent')}>{t.booked.title}</h3>
        <p className={MESSAGE}>{t.booked.message}</p>
      </div>
      <dl className="border-accent/20 grid grid-cols-2 gap-4 border-t pt-4">
        {rows.map(([term, value]) => (
          <div key={term} className="flex flex-col gap-1.5">
            <dt className={cx(TERM, 'text-accent-muted')}>{term}</dt>
            <dd className="text-15">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
