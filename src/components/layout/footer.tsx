import { site } from '@/config/site';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

/*
 * Site footer, from the Projects / About / 404 boards. Rendered by each page,
 * like the header. Home uses it too, without the top border.
 *
 * Mobile: links on top (44px targets), copyright centered below.
 * Desktop (md): copyright left, links right, in the 1280px column; links
 * turn fg on hover/focus.
 */

/** Fixed year, as designed. */
const COPYRIGHT = `© 2026 ${site.name}`;

const LINK = cx(
  'inline-flex min-h-11 items-center px-2.5 text-fg-subtle hover:text-fg-subtle',
  'md:inline md:min-h-0 md:px-0 md:hover:text-fg md:focus-visible:text-fg',
  'md:transition-[color] md:duration-150 md:ease-[ease]',
);

type FooterProps = {
  locale: Locale;
  /** Top border. Home and Projects have none. */
  border?: boolean;
  /** Desktop padding 20px / 24px instead of 24px / 32px (the one-screen Projects board). */
  compact?: boolean;
};

export function Footer({ locale, border = true, compact = false }: FooterProps) {
  const t = getDictionary(locale);
  const links = [
    { href: site.socials.github.url, label: site.socials.github.label },
    { href: site.socials.linkedin.url, label: site.socials.linkedin.label },
    { href: `mailto:${site.email}`, label: t.footer.email },
  ];

  return (
    <footer
      className={cx(
        'relative z-1 mx-auto w-full max-w-page px-4 pt-5 pb-7 md:px-8',
        compact ? 'md:pt-5 md:pb-6' : 'md:pt-6 md:pb-8',
        border && 'border-line-subtle border-t',
      )}
    >
      <div
        className={cx(
          'flex flex-col items-center gap-2 font-mono text-12 text-fg-subtle uppercase tracking-8',
          'md:flex-row md:flex-wrap md:justify-between md:gap-4',
        )}
      >
        <span>{COPYRIGHT}</span>
        {/* First on mobile, after the copyright from md (as on the boards). */}
        <div className="order-first flex gap-2 md:order-none md:flex-wrap md:gap-6">
          {links.map(({ href, label }) => (
            <a key={href} href={href} className={LINK}>
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
