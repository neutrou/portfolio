import { site } from '@/config/site';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

const COPYRIGHT = `© ${site.copyrightYear} ${site.name}`;

const LINK = cx(
  'inline-flex min-h-11 items-center px-2.5 text-fg-subtle hover:text-fg-subtle',
  'md:inline md:min-h-0 md:px-0 md:hover:text-fg md:focus-visible:text-fg',
  'md:transition-[color]',
);

type FooterProps = {
  locale: Locale;
  topBorder?: boolean;
  compact?: boolean;
};

export function Footer({ locale, topBorder = true, compact = false }: FooterProps) {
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
        topBorder && 'border-line-subtle border-t',
      )}
    >
      <div
        className={cx(
          'flex flex-col items-center gap-2 font-mono text-12 text-fg-subtle uppercase tracking-8',
          'md:flex-row md:flex-wrap md:justify-between md:gap-4',
        )}
      >
        <span>{COPYRIGHT}</span>
        <div className="order-first flex gap-2 md:order-0 md:flex-wrap md:gap-6">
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
