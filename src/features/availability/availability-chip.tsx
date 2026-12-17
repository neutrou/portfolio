import Link from 'next/link';
import { site } from '@/config/site';
import type { Availability } from '@/content/schemas/availability';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

const TONE = {
  open: cx('border-signal/45 bg-signal/8 text-signal', 'hover:border-signal/70 hover:bg-signal/16'),
  booked: cx(
    'border-accent/45 bg-accent/8 text-accent',
    'hover:border-accent/70 hover:bg-accent/16 focus-visible:outline-accent',
  ),
} as const;

type AvailabilityChipProps = {
  locale: Locale;
  availability?: Availability;
  className?: string;
};

export function AvailabilityChip({
  locale,
  availability = site.availability,
  className,
}: AvailabilityChipProps) {
  const { status } = availability;
  const t = getDictionary(locale).availability[status];

  return (
    <Link
      href={`/${locale}/about#contact`}
      className={cx(
        'box-content inline-flex min-h-9 flex-none items-center gap-2.5 rounded-full border px-3.5',
        'font-mono text-11 uppercase tracking-8 whitespace-nowrap',
        'transition-[background-color,border-color]',
        'md:px-4 md:text-12',
        TONE[status],
        className,
      )}
    >
      {status === 'open' ? (
        <span aria-hidden="true" className="bg-signal animate-pulse-ring size-2 rounded-full" />
      ) : (
        <span aria-hidden="true" className="border-accent size-2 rounded-full border" />
      )}
      {t.title}
    </Link>
  );
}
