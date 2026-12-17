import { Panel } from '@/components/ui/panel';
import { SectionHeader } from '@/components/ui/section-header';
import { processSteps } from '@/content';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

export function AboutProcess({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).about;

  return (
    <section
      aria-labelledby="how-title"
      data-anchor="about-process"
      className="border-line flex flex-col gap-4 border-t pt-8 md:gap-7 md:pt-12"
    >
      <SectionHeader
        index="02"
        label={t.howLabel}
        title={t.howTitle}
        titleId="how-title"
        titleClassName="text-28 max-md:mb-1 md:text-32"
      />
      <ol className="flex flex-col gap-3 md:grid md:grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] md:gap-5">
        {processSteps.map((step, index) => {
          const number = String(index + 1).padStart(2, '0');
          return (
            <Panel
              as="li"
              key={step.title.en}
              data-anchor={`process-${number}`}
              className="flex flex-col gap-2.5 p-5 md:gap-3.5 md:p-7"
            >
              <span className="text-12 text-accent md:text-13 font-mono">{number}</span>
              <h3 className="font-display text-20 md:text-22 font-semibold uppercase">
                {step.title[locale]}
              </h3>
              <p className="text-15 text-fg-muted leading-[1.6]">{step.body[locale]}</p>
            </Panel>
          );
        })}
      </ol>
    </section>
  );
}
