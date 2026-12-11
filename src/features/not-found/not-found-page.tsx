import Link from 'next/link';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/eyebrow';
import { Highlight } from '@/components/ui/highlight';
import { ArrowRightIcon } from '@/components/ui/icons';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';
import { Skyline } from './skyline';

/*
 * The metro line runs across on desktop and down on mobile: same markup, the
 * stops are absolutely placed along the track from `md` up.
 * `overflow-clip`, not the board's `overflow: hidden`, so the header stays sticky.
 */

const STOP = cx(
  'group/stop relative flex min-h-13 items-center gap-4.5 text-fg no-underline hover:text-signal',
  'focus-visible:outline-offset-6',
  'md:absolute md:top-0 md:min-h-0 md:min-w-22 md:-translate-x-1/2 md:flex-col',
);

const STOP_DOT = cx(
  'size-6 flex-none rounded-full border-5 border-signal bg-bg group-hover/stop:bg-signal',
  'md:size-7',
);

const STOP_LABEL = 'eyebrow text-13';

export function NotFoundPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const stops = [
    { href: `/${locale}`, label: t.nav.home, left: 'md:left-[8%]' },
    { href: `/${locale}/projects`, label: t.nav.projects, left: 'md:left-[34%]' },
    { href: `/${locale}/about`, label: t.nav.about, left: 'md:left-[60%]' },
  ] as const;

  return (
    <div className="relative flex flex-1 flex-col overflow-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <Skyline className="absolute inset-x-0 bottom-0 block h-[60%] w-full md:h-[92%]" />
        <div
          className={cx(
            'absolute inset-0',
            'bg-[radial-gradient(ellipse_at_75%_105%,color-mix(in_srgb,var(--color-alert)_22%,transparent),transparent_50%),radial-gradient(ellipse_at_40%_100%,color-mix(in_srgb,var(--color-signal)_16%,transparent),transparent_45%)]',
          )}
        />
        <div
          className={cx(
            'absolute inset-0',
            'bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-bg)_95%,transparent)_0%,color-mix(in_srgb,var(--color-bg)_80%,transparent)_40%,color-mix(in_srgb,var(--color-bg)_25%,transparent)_75%,color-mix(in_srgb,var(--color-bg)_50%,transparent)_100%)]',
            'md:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--color-bg)_92%,transparent)_0%,color-mix(in_srgb,var(--color-bg)_65%,transparent)_38%,color-mix(in_srgb,var(--color-bg)_10%,transparent)_75%,transparent_100%)]',
          )}
        />
        <div className="absolute inset-x-0 top-0 h-[30%] bg-[linear-gradient(180deg,var(--color-bg),transparent)]" />
      </div>

      <Header locale={locale} />
      <main
        id="main"
        tabIndex={-1}
        className="max-w-page relative z-1 mx-auto flex w-full flex-1 px-4 py-10 md:min-h-0 md:px-8 md:py-12"
      >
        <div className="flex flex-1 flex-col gap-9 md:justify-center md:gap-14">
          <div className="flex flex-col gap-4 md:gap-5.5">
            <Eyebrow className="text-12 md:text-13">{t.notFound.kicker}</Eyebrow>
            <h1 className="font-display text-34 md:text-62 flex flex-col gap-1 leading-[1.02] font-bold uppercase md:gap-1.5">
              <span>{t.notFound.line1}</span>
              <span>
                <Highlight text={t.notFound.line2} />
              </span>
              <span>
                <Highlight text={t.notFound.line3} tone="signal" />
              </span>
            </h1>
          </div>

          <nav
            aria-label={t.notFound.stopsAriaLabel}
            className="relative flex flex-col gap-2.5 pb-16 md:block md:h-22.5 md:pb-0"
          >
            <span
              aria-hidden="true"
              className="bg-signal absolute top-6.5 left-2.25 h-46.5 w-1.5 md:top-2.75 md:right-[14%] md:left-0 md:h-1.5 md:w-auto"
            />
            <span
              aria-hidden="true"
              className={cx(
                'absolute top-55.5 left-2.25 h-14 w-1.5 animate-blink-track opacity-85',
                'bg-[repeating-linear-gradient(180deg,var(--color-signal-muted)_0_10px,transparent_10px_18px)]',
                '[filter:drop-shadow(0_0_4px_color-mix(in_srgb,var(--color-signal)_60%,transparent))]',
                'md:top-2.75 md:right-0 md:left-[86%] md:h-1.5 md:w-auto',
                'md:bg-[repeating-linear-gradient(90deg,var(--color-signal-muted)_0_10px,transparent_10px_18px)]',
              )}
            />
            {stops.map(({ href, label, left }) => (
              <Link key={href} href={href} className={cx(STOP, left)}>
                <span aria-hidden="true" className={STOP_DOT} />
                <span className={STOP_LABEL}>{label}</span>
              </Link>
            ))}
            <div
              className={cx(
                'relative flex min-h-13 items-center gap-4.5 text-accent',
                'md:absolute md:-top-1.5 md:left-[86%] md:min-h-0 md:-translate-x-1/2 md:flex-col md:gap-3',
              )}
            >
              <span aria-hidden="true" className="bg-accent h-2.5 w-6 flex-none md:h-10 md:w-3.5" />
              <span className={STOP_LABEL}>{t.notFound.youAreHere}</span>
            </div>
          </nav>

          <div className="flex flex-col gap-2.5 md:-mt-9 md:items-start">
            <Button
              variant="primary"
              href={`/${locale}`}
              className={cx(
                '[--btn-px:22px] md:[--btn-h:52px] md:[--btn-px:26px]',
                'max-md:flex max-md:[&>span]:flex-1 max-md:[&>span]:justify-between',
              )}
            >
              {t.notFound.keepRunning}
              <ArrowRightIcon size={18} />
            </Button>
            <span className="text-12 text-fg-subtle tracking-8 font-mono uppercase md:w-50.5 md:text-center">
              {t.notFound.keepRunningHint}
            </span>
          </div>
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
