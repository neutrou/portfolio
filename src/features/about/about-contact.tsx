import { Button } from '@/components/ui/button';
import { CornerBrackets, DIAGONAL_CORNERS } from '@/components/ui/corner-brackets';
import { Eyebrow } from '@/components/ui/eyebrow';
import { Highlight } from '@/components/ui/highlight';
import { ArrowRightIcon, ExternalLinkIcon } from '@/components/ui/icons';
import { Panel } from '@/components/ui/panel';
import { site } from '@/config/site';
import { AvailabilityCard } from '@/features/availability/availability-card';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';
import { CopyEmailButton } from './copy-email-button';

const [EMAIL_USER, EMAIL_DOMAIN] = site.email.split('@');

/*
 * Mobile puts the availability card after the email panel: the desktop
 * wrappers become `contents` there, and `order` moves what follows the panel.
 */

export function AboutContact({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).about;
  const { github, linkedin } = site.socials;
  const channels = [
    { id: 'linkedin', href: linkedin.url, name: linkedin.label, detail: linkedin.handle },
    { id: 'github', href: github.url, name: github.label, detail: github.handle },
    {
      id: 'coffee',
      href: `mailto:${site.email}?subject=${encodeURIComponent(t.coffeeSubject)}`,
      name: t.coffee,
      detail: t.coffeeWhere,
    },
  ];

  return (
    <section
      id="contact"
      aria-labelledby="talk-title"
      data-anchor="about-contact"
      className="border-line flex scroll-mt-21 flex-col gap-8 border-t pt-10 md:scroll-mt-25 md:gap-12 md:pt-16"
    >
      <div className="max-md:contents md:flex md:flex-col md:gap-6">
        <Eyebrow className="text-12 md:text-13 max-md:-mb-3.5">{`05 · ${t.contactLabel}`}</Eyebrow>
        <div className="max-md:contents md:flex md:flex-wrap md:items-start md:gap-12">
          <div className="flex min-w-0 flex-col gap-4.5 md:flex-[999_1_520px] md:gap-6">
            <h2
              id="talk-title"
              className={cx(
                'font-bold font-display text-46 uppercase leading-[0.96]',
                'md:text-[clamp(48px,6.4vw,96px)] md:leading-[0.95] md:[text-box:trim-start_cap_alphabetic]',
              )}
            >
              <Highlight text={t.contactTitle} />
            </h2>
            <p className="text-16 text-fg-muted md:text-18 leading-[1.6] md:max-w-[50ch]">
              {t.contactIntro}
            </p>
          </div>
          <div className="min-w-0 max-md:order-1 md:max-w-115 md:flex-[1_1_360px]">
            <AvailabilityCard locale={locale} />
          </div>
        </div>
      </div>

      <Panel
        data-anchor="contact-email"
        className={cx(
          'grid-bg flex flex-col gap-4.5 px-5 py-6',
          'md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-8 md:p-[clamp(28px,4vw,56px)]',
        )}
      >
        <CornerBrackets
          corners={DIAGONAL_CORNERS}
          color="accent"
          className="[--corner:20px] md:[--corner:28px]"
        />
        <div className="flex min-w-0 flex-col gap-4.5 md:flex-[999_1_480px] md:gap-3">
          <Eyebrow tone="subtle" className="text-11 md:text-13">
            {t.fastestWay}
          </Eyebrow>
          <a
            href={`mailto:${site.email}`}
            className="font-display text-26 leading-[1.1] font-bold max-md:tracking-tight md:text-[clamp(26px,2.9vw,42px)]"
          >
            <span className="whitespace-nowrap">{EMAIL_USER}</span>
            <wbr />
            <span className="whitespace-nowrap">{`@${EMAIL_DOMAIN}`}</span>
          </a>
        </div>
        <div className="flex flex-col gap-3.5 max-md:pt-1 md:flex-[1_1_auto] md:flex-row md:flex-wrap md:items-center md:gap-4">
          <CopyEmailButton email={site.email} labels={t.copyEmail} />
          <Button
            variant="primary"
            href={`mailto:${site.email}`}
            className={cx(
              '[--btn-px:22px] md:[--btn-fs:17px] md:[--btn-px:28px] md:[--notch:16px]',
              'max-md:order-first max-md:flex max-md:[&>span]:flex-1 max-md:[&>span]:justify-between',
            )}
          >
            {t.writeEmail}
            <ArrowRightIcon size={18} className="md:size-5" />
          </Button>
        </div>
      </Panel>

      <div className="flex flex-col gap-4 max-md:order-2 md:gap-5">
        <Eyebrow as="h3" tone="subtle" className="text-12 md:text-13">
          {t.elsewhere}
        </Eyebrow>
        <ul className="flex flex-col gap-3 md:grid md:grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] md:gap-5">
          {channels.map(({ id, href, name, detail }, index) => (
            <li key={id} data-anchor={`channel-${id}`}>
              <a
                href={href}
                className={cx(
                  'group flex min-h-18.5 items-center gap-3.5 border border-line bg-surface px-4',
                  'md:grid md:grid-cols-[1fr_auto] md:gap-x-0 md:gap-y-7 md:p-6',
                  'transition-[border-color,background-color] duration-200',
                  'hover:border-line-strong hover:bg-surface-2 hover:text-fg',
                )}
              >
                <span className="text-12 text-accent md:text-13 font-mono">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="flex flex-1 flex-col gap-0.5 md:col-span-2 md:row-start-2 md:gap-1.5">
                  <span className="font-display text-20 md:text-28 font-bold uppercase">
                    {name}
                  </span>
                  <span className="text-12 text-fg-subtle md:text-13 font-mono">{detail}</span>
                </span>
                <ExternalLinkIcon
                  size={20}
                  className={cx(
                    'md:col-start-2 md:row-start-1 md:size-5.5',
                    'transition-[translate,color] duration-200',
                    'group-hover:translate-x-0.75 group-hover:-translate-y-0.75 group-hover:text-accent',
                    'motion-reduce:group-hover:translate-none',
                  )}
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
