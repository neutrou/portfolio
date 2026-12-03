import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';
import { LocaleSwitcher } from './locale-switcher';
import { Logo } from './logo';

/*
 * Site header, from the Main / Projects / About boards (desktop and mobile).
 * Rendered by each page, not the layout, so it stays a server component and
 * still knows which link is current (aria-current).
 *
 * Mobile: logo mark only (the link is named "Home"), 48px-tall nav links
 * 2px apart, then the language globe.
 * Desktop (md): mark + name, the 1216px content column, 28px between links,
 * hover → fg, then the FR / EN links. The current link is accent and keeps it
 * on hover/focus.
 */

export type HeaderPage = 'home' | 'projects' | 'about';

type HeaderProps = {
  locale: Locale;
  /** The page being shown. Omitted where no nav link matches (404). */
  current?: HeaderPage | undefined;
};

const LINK = cx(
  'flex min-h-12 items-center px-2.5 font-mono text-12 uppercase tracking-10',
  'md:min-h-0 md:px-0 md:text-13 md:tracking-8',
  'md:transition-[color] md:duration-150 md:ease-[ease]',
);

/* Mobile links keep their color on hover, as on the mobile boards. */
const LINK_IDLE = 'text-fg-subtle hover:text-fg-subtle md:hover:text-fg md:focus-visible:text-fg';
const LINK_CURRENT = 'text-accent hover:text-accent';

export function Header({ locale, current }: HeaderProps) {
  const t = getDictionary(locale);
  const links = [
    { page: 'home', href: `/${locale}`, label: t.nav.home },
    { page: 'projects', href: `/${locale}/projects`, label: t.nav.projects },
    { page: 'about', href: `/${locale}/about`, label: t.nav.about },
  ] as const;

  return (
    <header
      className={cx(
        'sticky top-0 z-50 flex items-center justify-between gap-3 border-line-subtle border-b',
        'bg-bg/92 px-4 py-3.5 backdrop-blur-[10px]',
        'md:flex-wrap md:gap-5 md:bg-bg/88 md:px-[max(32px,calc((100%-1216px)/2))] md:py-5',
      )}
    >
      <Link
        href={`/${locale}`}
        className="text-fg hover:text-fg flex min-h-11 items-center md:min-h-0"
      >
        <Logo markClassName="size-8 md:size-9" nameClassName="hidden md:inline" />
        {/* The name is hidden on mobile: the mark alone is the home link. */}
        <span className="sr-only md:hidden">{t.nav.home}</span>
      </Link>

      <nav aria-label={t.nav.label} className="flex items-center gap-0.5 md:flex-wrap md:gap-7">
        {links.map(({ page, href, label }) => (
          <Link
            key={page}
            href={href}
            // Only on the current link (next/link's types refuse an explicit undefined).
            {...(page === current && { 'aria-current': 'page' as const })}
            className={cx(LINK, page === current ? LINK_CURRENT : LINK_IDLE)}
          >
            {label}
          </Link>
        ))}
        <LocaleSwitcher locale={locale} labels={t.language} />
      </nav>
    </header>
  );
}
