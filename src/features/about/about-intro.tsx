import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/eyebrow';
import { Highlight } from '@/components/ui/highlight';
import { ArrowDownIcon, DownloadIcon } from '@/components/ui/icons';
import { ScanHud } from '@/components/ui/scan-hud';
import { cv } from '@/content';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

/*
 * Mobile puts the ScanHud between the title and the text: the desktop
 * wrappers become `contents` there, and everything after the title moves
 * below the ScanHud with `order-1`.
 */

export function AboutIntro({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).about;
  const cvPath = cv[locale];
  const cvButtonClassName = cx(
    'btn-h-56 md:btn-h-52',
    'max-md:order-1 max-md:flex max-md:[&>span]:flex-1 max-md:[&>span]:justify-center',
  );
  const cvButtonContent = (
    <>
      {t.downloadCv}
      <DownloadIcon size={16} />
    </>
  );

  return (
    <section
      aria-labelledby="who-title"
      data-anchor="about-intro"
      className="flex flex-col gap-5.5 md:gap-7"
    >
      <Eyebrow className="text-12 md:text-13">{`01 · ${t.whoLabel}`}</Eyebrow>
      <div className="max-md:contents md:flex md:flex-wrap md:items-stretch md:gap-18">
        <div
          className={cx(
            'max-md:contents',
            'md:flex md:w-181.25 md:min-w-[min(560px,100%)] md:flex-[0_1_auto] md:flex-col md:gap-7',
          )}
        >
          <h1
            id="who-title"
            className={cx(
              'font-bold font-display text-36 uppercase leading-[1.02]',
              'md:text-[clamp(40px,4.6vw,64px)] md:leading-[0.98] md:[text-box:trim-start_cap_alphabetic]',
            )}
          >
            {t.whoTitle}
          </h1>
          <div className="text-16 text-fg-muted md:text-18 flex flex-col gap-4 leading-[1.7] max-md:order-1 md:gap-4.5">
            <p>
              <Highlight text={t.introSchool} />
            </p>
            <p>
              <Highlight text={t.introTeamwork} />
              <br className="max-md:hidden" /> <Highlight text={t.introExplaining} />
            </p>
            <p>
              <Highlight text={t.introOffTheClock} />
            </p>
          </div>
          <div className="max-md:contents md:flex md:flex-wrap md:items-center md:gap-5">
            <Button
              variant="primary"
              href="#contact"
              className={cx(
                '[--btn-fs:17px] [--btn-px:22px] md:[--btn-fs:16px] md:[--btn-h:52px] md:[--btn-px:28px]',
                'max-md:order-1 max-md:flex max-md:[&>span]:flex-1 max-md:[&>span]:justify-between',
              )}
            >
              {t.talk}
              <ArrowDownIcon size={20} className="md:size-4.5" />
            </Button>
            {cvPath ? (
              <Button
                variant="secondary"
                href={cvPath}
                download={`Victor-Algranti-CV-${locale.toUpperCase()}.pdf`}
                className={cvButtonClassName}
              >
                {cvButtonContent}
              </Button>
            ) : (
              <Button variant="secondary" disabled className={cvButtonClassName}>
                {cvButtonContent}
              </Button>
            )}
          </div>
        </div>
        <div className="max-md:contents md:flex md:min-w-[min(320px,100%)] md:flex-[1_1_320px]">
          <ScanHud className="aspect-square md:aspect-auto md:min-h-105 md:flex-1" />
        </div>
      </div>
    </section>
  );
}
