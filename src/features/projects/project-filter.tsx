'use client';

import type { ProjectContext } from '@/content/schemas/project-contexts';
import { cx } from '@/lib/cx';
import { replaceQuery, useContextFilter } from './projects-query';

type ProjectFilterProps = {
  options: { value: ProjectContext | null; label: string }[];
  projectContexts: ProjectContext[];
  labels: { ariaLabel: string; noMatch: string; shownCount: string; shownCountOne: string };
};

export function ProjectFilter({ options, projectContexts, labels }: ProjectFilterProps) {
  const current = useContextFilter();
  const shown = current
    ? projectContexts.filter((context) => context === current).length
    : projectContexts.length;
  const status =
    shown === 0
      ? labels.noMatch
      : shown === 1
        ? labels.shownCountOne
        : labels.shownCount.replace('{count}', String(shown));

  const pick = (value: ProjectContext | null) => {
    // Dropping the selection selects the filter's first project.
    if (value !== current) replaceQuery({ context: value, project: null });
  };

  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: the boards' markup; a <fieldset> brings UA layout quirks (min-inline-size, legend slot) the design doesn't have */}
      <div
        role="group"
        aria-label={labels.ariaLabel}
        className="flex gap-1.5 md:ml-auto md:flex-wrap md:gap-2.5"
      >
        {options.map(({ value, label }) => {
          const pressed = value === current;
          return (
            <button
              key={value ?? 'all'}
              type="button"
              aria-pressed={pressed}
              onClick={() => pick(value)}
              className={cx(
                'flex min-h-11 min-w-0 flex-[1_1_auto] cursor-pointer items-center justify-center border px-2',
                'font-mono text-11 uppercase tracking-4 whitespace-nowrap',
                'md:flex-none md:px-4.5 md:text-12 md:tracking-8',
                'md:transition-[border-color,color]',
                pressed
                  ? 'border-signal bg-signal text-bg'
                  : 'border-line bg-transparent text-fg-muted md:hover:border-fg-subtle',
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {status}
      </p>
    </>
  );
}
