'use client';

import { type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '@/lib/cx';
import { ProjectDetails } from './project-details';
import type { ProjectView } from './project-view';
import { ProjectsEmpty } from './projects-empty';
import { filterProjects, replaceQuery, useContextFilter, useSelectedSlug } from './projects-query';

/*
 * The one-screen list and preview (WAI-ARIA tabs). Hover never selects, so
 * the preview stays put while the mouse crosses the list.
 */

const IMAGE_SIZES = '(min-width: 1344px) 743px, 58vw';

const hasMoreBelow = (list: HTMLElement) =>
  list.scrollHeight - list.scrollTop - list.clientHeight > 2;

type ProjectIndexProps = {
  projects: ProjectView[];
  ariaLabel: string;
  noMatchLabel: string;
};

export function ProjectIndex({ projects: all, ariaLabel, noMatchLabel }: ProjectIndexProps) {
  const context = useContextFilter();
  const slug = useSelectedSlug();
  const projects = filterProjects(all, context);
  const active = Math.max(
    0,
    projects.findIndex((project) => project.slug === slug),
  );
  const [more, setMore] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const current = projects[active];

  const select = (index: number) => {
    const project = projects[index];
    if (index === active || !project) return;
    replaceQuery({ project: project.slug });
  };

  useLayoutEffect(() => {
    const check = () => {
      if (listRef.current) setMore(hasMoreBelow(listRef.current));
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  });

  const onKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    const last = projects.length - 1;
    const next = {
      ArrowDown: active >= last ? 0 : active + 1,
      ArrowUp: active <= 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    // Focus selects (onFocus below).
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  const tabId = (project: ProjectView) => `project-tab-${project.number}`;
  const layout = 'fit:flex hidden min-h-0 flex-1 gap-20';

  if (!current) {
    return (
      <div className={cx(layout, 'items-start')}>
        <ProjectsEmpty label={noMatchLabel} />
      </div>
    );
  }

  return (
    <div className={cx(layout, 'items-stretch [container-type:size]')}>
      <ol
        ref={listRef}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the board's tab pattern, an ordered list as the tablist (each <li> is role="presentation"); valid WAI-ARIA
        role="tablist"
        aria-orientation="vertical"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        onScroll={(event) => setMore(hasMoreBelow(event.currentTarget))}
        className={cx(
          'scrollbar-thin-line min-h-0 min-w-max flex-[1.15_1_0] overflow-y-auto overscroll-contain',
          more && 'fade-bottom-48',
        )}
      >
        {projects.map((project, index) => {
          const selected = index === active;
          return (
            <li
              key={project.slug}
              role="presentation"
              data-anchor={`project-${project.slug}`}
              className="border-line border-b last:border-b-0"
            >
              <button
                type="button"
                role="tab"
                id={tabId(project)}
                aria-selected={selected}
                aria-controls="preview"
                tabIndex={selected ? 0 : -1}
                onClick={() => select(index)}
                onFocus={() => select(index)}
                className={cx(
                  'group grid min-h-19 w-full cursor-pointer grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-5 px-4 text-left',
                  'transition-[background-color]',
                  selected ? 'bg-surface' : 'bg-transparent',
                )}
              >
                <span
                  className={cx('font-mono text-13', selected ? 'text-signal' : 'text-fg-subtle')}
                >
                  {project.number}
                </span>
                <span
                  className={cx(
                    'whitespace-nowrap font-display font-semibold text-28 uppercase leading-[1.15]',
                    'transition-[color]',
                    selected ? 'text-fg' : 'text-fg-subtle group-hover:text-fg-hover',
                  )}
                >
                  {project.title}
                </span>
                <span className="text-11 text-fg-subtle tracking-10 font-mono whitespace-nowrap uppercase">
                  {project.category}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <aside
        id="preview"
        role="tabpanel"
        aria-labelledby={tabId(current)}
        className="border-line bg-surface relative box-content flex min-h-0 w-[clamp(280px,calc((100cqh-220px)*16/9),58%)] min-w-70 flex-[0_1_auto] flex-col self-stretch border"
      >
        {/* Remounted on each selection, so the screenshot fades in again. */}
        <ProjectDetails
          key={`${context ?? 'all'}:${current.slug}`}
          project={current}
          fadeIn
          imageSizes={IMAGE_SIZES}
        />
      </aside>
    </div>
  );
}
