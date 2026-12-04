import { Button } from '@/components/ui/button';
import { ALL_CORNERS, CornerBrackets } from '@/components/ui/corner-brackets';
import { Eyebrow } from '@/components/ui/eyebrow';
import { Highlight } from '@/components/ui/highlight';
import { ArrowRightIcon } from '@/components/ui/icons';
import { AvailabilityChip } from '@/features/availability/availability-chip';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

/*
 * The Home hero, from the Main boards (desktop from md, mobile below): a
 * gridded panel with accent corner brackets, the kicker and availability chip,
 * the headline, the intro and two calls to action.
 *
 * The boards order things differently per breakpoint. Desktop: kicker left,
 * chip right; "See my work" left, "Let's talk" right. Mobile: chip above the
 * kicker; "Let's talk" above "See my work", both full width. The markup
 * follows the desktop order and `order-first` moves the chip and "Let's talk"
 * up on mobile.
 */

/* Both buttons are full width on mobile: the root stretches, then its face. */
const FULL_WIDTH_ON_MOBILE = 'max-md:flex max-md:[&>span]:flex-1';

export function Hero({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).home;

  return (
    <section
      aria-labelledby="hero-title"
      className={cx(
        'grid-bg relative flex flex-col gap-6.5 border border-line bg-surface px-5.5 py-7',
        'md:gap-9 md:p-[clamp(28px,5vw,72px)]',
      )}
    >
      <CornerBrackets
        corners={ALL_CORNERS}
        color="accent"
        className="[--corner:20px] md:[--corner:28px]"
      />

      <div
        className={cx(
          'flex flex-col items-start gap-3.5',
          'md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-4',
        )}
      >
        <Eyebrow tone="subtle" className="text-11 md:text-13 leading-[1.6] md:leading-[normal]">
          {t.kicker}
        </Eyebrow>
        <AvailabilityChip locale={locale} className="order-first md:order-none" />
      </div>

      <h1
        id="hero-title"
        className={cx(
          'font-bold font-display text-42 uppercase leading-none',
          'md:max-w-[16ch] md:text-[clamp(44px,7.2vw,104px)] md:leading-[0.98] md:tracking-tight',
        )}
      >
        <Highlight text={t.headline} />
      </h1>

      <p className="text-16 text-fg-muted leading-[1.6] md:max-w-[60ch] md:text-[clamp(17px,1.5vw,20px)]">
        {t.intro}
      </p>

      <div
        className={cx(
          'flex flex-col gap-5',
          'md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-6',
        )}
      >
        <Button
          variant="secondary"
          href={`/${locale}/projects`}
          className={cx(
            'btn-h-56 [--btn-fs:17px] [--btn-px:36px] md:[--btn-px:38px]',
            FULL_WIDTH_ON_MOBILE,
            'max-md:[&>span]:justify-center',
          )}
        >
          {t.work}
        </Button>
        <Button
          variant="primary"
          href={`/${locale}/about#contact`}
          className={cx(
            '[--btn-fs:17px] [--btn-px:22px] md:[--btn-px:32px] md:[--notch:16px]',
            FULL_WIDTH_ON_MOBILE,
            'max-md:[&>span]:justify-between',
            'order-first md:order-none',
          )}
        >
          {t.talk}
          <ArrowRightIcon size={20} />
        </Button>
      </div>
    </section>
  );
}
