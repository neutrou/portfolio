import { Button } from '@/components/ui/button';
import { ArrowRightIcon } from '@/components/ui/icons';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

/*
 * "Have a project in mind?", the bar that closes the Projects page, linking
 * to the contact section of About.
 *
 * Desktop (md): one compact row, 48px button. Mobile: pushed to the bottom of
 * the page, a full-width 56px button with the arrow at the far end. The
 * button keeps the Buttons board hover at every width (the mobile board gives
 * it none; hover never fires on touch).
 */

export function ProjectsCta({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).projectsPage;

  return (
    <div
      className={cx(
        'mt-auto flex flex-none flex-col gap-4.5 border border-line bg-surface px-5 py-6',
        'md:mt-0 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-6 md:gap-y-4 md:py-4 md:pr-4 md:pl-7',
      )}
    >
      <p className="font-display text-24 md:text-22 font-semibold uppercase">{t.ctaTitle}</p>
      <Button
        variant="primary"
        href={`/${locale}/about#contact`}
        className={cx(
          '[--btn-px:22px] md:[--btn-h:48px] md:[--btn-px:24px]',
          'max-md:flex max-md:[&>span]:flex-1 max-md:[&>span]:justify-between',
        )}
      >
        {t.cta}
        <ArrowRightIcon size={18} />
      </Button>
    </div>
  );
}
