'use client';

import type { ProjectContext } from '@/content/schemas/project-contexts';
import { cx } from '@/lib/cx';
import { filterProjects, replaceQuery, useContextFilter } from './projects-query';

/*
 * The Projects filter, from the boards: toggle chips (`aria-pressed`) in a
 * named group, the pressed one filled cyan. Desktop (md): in the title row,
 * pushed right, 12px labels, 18px padding, 10px apart; hover (mouse) lightens
 * an unpressed chip's border. Mobile: under the title, the chips sharing the
 * width (11px labels, 8px padding, 6px apart).
 *
 * The filter lives in the URL (projects-query.ts). Picking one resets the
 * selection to its first project. A status line, for screen readers only,
 * says how many projects are shown.
 */

type ProjectFilterProps = {
  /** "All" first, then one chip per context. */
  options: { value: ProjectContext | null; label: string }[];
  /** Every project's context, to count what a filter shows. */
  contexts: ProjectContext[];
  labels: {
    /** The group's accessible name. */
    group: string;
    /** No project shown. */
    empty: string;
    /** `{count}`: 2 or more. */
    count: string;
    countOne: string;
  };
};

export function ProjectFilter({ options, contexts, labels }: ProjectFilterProps) {
  const current = useContextFilter();
  const shown = filterProjects(
    contexts.map((context) => ({ context })),
    current,
  ).length;
  const status =
    shown === 0
      ? labels.empty
      : shown === 1
        ? labels.countOne
        : labels.count.replace('{count}', String(shown));

  const pick = (value: ProjectContext | null) => {
    if (value !== current) replaceQuery({ context: value, project: null });
  };

  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: the boards' markup; a <fieldset> brings UA layout quirks (min-inline-size, legend slot) the design doesn't have */}
      <div
        role="group"
        aria-label={labels.group}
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
                'md:flex-none md:px-[18px] md:text-12 md:tracking-8',
                'md:transition-[border-color,color] md:duration-150 md:ease-[ease]',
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
