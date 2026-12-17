import { CornerBrackets, DIAGONAL_CORNERS } from '@/components/ui/corner-brackets';
import { Panel } from '@/components/ui/panel';
import { SectionHeader } from '@/components/ui/section-header';
import { toolkit } from '@/content';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

function MostUsedMarker() {
  return (
    <span
      aria-hidden="true"
      className="bg-signal size-2 flex-none [clip-path:polygon(0_0,100%_0,100%_50%,50%_100%,0_100%)]"
    />
  );
}

export function AboutToolkit({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).about;

  return (
    <section
      aria-labelledby="stack-title"
      data-anchor="about-toolkit"
      className="border-line flex flex-col gap-4 border-t pt-8 md:gap-7 md:pt-12"
    >
      <SectionHeader
        index="03"
        label={t.toolkitLabel}
        title={t.toolkitTitle}
        titleId="stack-title"
        titleClassName="text-28 max-md:mb-1 md:text-32"
      />
      <Panel className="grid grid-cols-2 min-[901px]:grid-cols-4">
        {toolkit.map((group) => (
          <div
            key={group.id}
            data-anchor={`toolkit-${group.id}`}
            className={cx(
              'group/column flex min-w-0 flex-col gap-3.5 border-line-subtle px-3.5 py-5 md:gap-4 md:px-5 md:py-6',
              'even:border-l min-[901px]:not-first:border-l',
            )}
          >
            <h3
              className={cx(
                'bg-surface-3 font-bold font-display text-16 uppercase tracking-4 md:text-20',
                '-mx-3.5 -mt-5 mb-0.5 px-3.5 py-3 md:-mx-5 md:-mt-6 md:px-5 md:py-3.5',
              )}
            >
              {group.title[locale]}
            </h3>
            <ul className="text-15 flex flex-col gap-2.5 max-md:leading-[1.35]">
              {group.items.map(({ name, mostUsed }, index) => {
                if (!mostUsed) return <li key={name}>{name}</li>;
                const tooltipId = `toolkit-${group.id}-tooltip-${index}`;
                return (
                  <li
                    key={name}
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: the tooltip must open from the keyboard and on tap; Safari doesn't focus a tapped <button>
                    tabIndex={0}
                    aria-label={mostUsed.ariaLabel[locale]}
                    aria-describedby={tooltipId}
                    className={cx(
                      'group/item relative flex w-max cursor-help items-center gap-2 focus-visible:outline-1 md:gap-2.5',
                      'max-md:min-h-6 max-md:max-w-full max-md:[-webkit-tap-highlight-color:transparent]',
                    )}
                  >
                    {name}
                    <MostUsedMarker />
                    <span
                      id={tooltipId}
                      role="tooltip"
                      className={cx(
                        'pointer-events-none absolute bottom-[calc(100%+8px)] left-0 z-5 box-content w-max max-w-55 md:bottom-[calc(100%+10px)]',
                        'max-md:group-even/column:right-0 max-md:group-even/column:left-auto',
                        'border border-signal bg-bg px-2.5 py-2 font-mono text-11 leading-[1.5] tracking-2',
                        'translate-y-1 opacity-0 transition-[opacity,translate] motion-reduce:translate-y-0 motion-reduce:transition-none',
                        'group-hover/item:translate-y-0 group-hover/item:opacity-100',
                        'group-focus-visible/item:translate-y-0 group-focus-visible/item:opacity-100',
                        'pointer-coarse:group-focus/item:translate-y-0 pointer-coarse:group-focus/item:opacity-100',
                      )}
                    >
                      {mostUsed.tooltip[locale]}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <CornerBrackets
          corners={DIAGONAL_CORNERS}
          color="accent"
          className="[--corner:18px] md:[--corner:22px]"
        />
      </Panel>
      <p className="text-11 text-fg-subtle tracking-6 md:text-12 flex items-center gap-2 font-mono">
        <MostUsedMarker />
        <span className="pointer-coarse:hidden">{t.mostUsedHover}</span>
        <span className="not-pointer-coarse:hidden">{t.mostUsedTap}</span>
      </p>
    </section>
  );
}
