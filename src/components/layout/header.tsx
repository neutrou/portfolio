import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';
import { LocaleSwitcher } from './locale-switcher';
import { Logo } from './logo';

/*
 * Rendered by each page, not the layout, so it stays a server component and
 * still knows which link is current.
 */

type HeaderPage = 'home' | 'projects' | 'about';

type HeaderProps = {
  locale: Locale;
  currentPage?: HeaderPage | undefined;
};

const LINK = cx(
  'flex min-h-12 items-center whitespace-nowrap font-mono text-12 uppercase tracking-10',
  'md:min-h-0 md:px-0 md:text-13 md:tracking-8',
  'md:transition-[color]',
);

/* The French labels are wider than the boards' 390px leaves room for on narrower
   phones: their spacing shrinks with the screen, down to 320px. */
const SPACING = {
  en: { header: 'gap-3', link: 'px-2.5' },
  fr: {
    header: 'gap-[clamp(3px,16vw_-_48px,12px)]',
    link: 'px-[clamp(2px,14vw_-_42.5px,10px)]',
  },
} satisfies Record<Locale, { header: string; link: string }>;

const LINK_IDLE = 'text-fg-subtle hover:text-fg-subtle md:hover:text-fg md:focus-visible:text-fg';
const LINK_CURRENT = 'text-accent hover:text-accent';

export function Header({ locale, currentPage }: HeaderProps) {
  const t = getDictionary(locale);
  const links = [
    { page: 'home', href: `/${locale}`, label: t.nav.home },
    { page: 'projects', href: `/${locale}/projects`, label: t.nav.projects },
    { page: 'about', href: `/${locale}/about`, label: t.nav.about },
  ] as const;

  return (
    <header
      className={cx(
        'sticky top-0 z-50 flex items-center justify-between border-line-subtle border-b',
        'bg-bg/92 px-4 py-3.5 backdrop-blur-[10px]',
        SPACING[locale].header,
        'md:flex-wrap md:gap-5 md:bg-bg/88 md:px-[max(32px,calc((100%-1216px)/2))] md:py-5',
      )}
    >
      <Link
        href={`/${locale}`}
        className="text-fg hover:text-fg flex min-h-11 items-center md:min-h-0"
      >
        <Logo markClassName="size-8 md:size-9" nameClassName="hidden md:inline" />
        <span className="sr-only md:hidden">{t.nav.home}</span>
      </Link>

      <nav aria-label={t.nav.ariaLabel} className="flex items-center gap-0.5 md:flex-wrap md:gap-7">
        {links.map(({ page, href, label }) => (
          <Link
            key={page}
            href={href}
            // Only on the current link (next/link's types refuse an explicit undefined).
            {...(page === currentPage && { 'aria-current': 'page' as const })}
            className={cx(
              LINK,
              SPACING[locale].link,
              page === currentPage ? LINK_CURRENT : LINK_IDLE,
            )}
          >
            {label}
          </Link>
        ))}
        <LocaleSwitcher locale={locale} labels={t.language} />
      </nav>
    </header>
  );
}
