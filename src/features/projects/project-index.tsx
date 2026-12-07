'use client';

import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { cx } from '@/lib/cx';
import { ProjectDetails } from './project-details';
import type { ProjectView } from './project-view';

/*
 * The Projects list and preview, from the Projects board ("index +
 * preview"), shown only when they fit on one screen (`fit`, wider than 1040px
 * and taller than 620px). Otherwise the page shows the cards
 * (project-cards.tsx).
 *
 * Tabs: the list is a vertical tablist, the preview its tabpanel. A row is
 * selected by a click or by keyboard focus, never by hover (the preview stays
 * put while the mouse moves over the list). Roving tabindex: the list is one
 * Tab stop; Up/Down move between rows and wrap, Home/End jump to the ends.
 *
 * The selection is kept in the URL (`?project=<slug>`, replaced in place, no
 * history entry): it survives a language switch (the switcher keeps the
 * query), a refresh and a shared link. Read while rendering, so the page a
 * language switch lands on shows the right row from its first frame (read in
 * an effect instead, the first row would show selected for a frame, then its
 * colors would cross-fade). The pre-built HTML knows no URL: it shows the
 * first project until hydration. An unknown slug is ignored.
 *
 * Rows never wrap: the list is at least as wide as its widest row.
 *
 * The list scrolls on its own, its last 48px fading out while more rows are
 * below. The preview takes the full height, its width following the height so
 * a 16:9 screenshot and the text fill it, narrowing (down to 280px) when the
 * list needs the room. Content-box, as on the board: its border is outside
 * that width.
 */

/* The preview's screenshot width: at most 58% of the page. */
const IMAGE_SIZES = '(min-width: 1344px) 743px, 58vw';

/** The URL query parameter holding the selected project's slug. */
const PARAM = 'project';

/** The slug in the URL. Read once: later selections are component state. */
const noSubscription = () => () => {};
const slugInUrl = () => new URLSearchParams(window.location.search).get(PARAM);
const noSlugOnServer = () => null;

/** Room below the list's visible part, as the board checks it. */
const hasMoreBelow = (list: HTMLElement) =>
  list.scrollHeight - list.scrollTop - list.clientHeight > 2;

type ProjectIndexProps = {
  projects: ProjectView[];
  /** Accessible name of the list. */
  label: string;
};

export function ProjectIndex({ projects, label }: ProjectIndexProps) {
  const urlSlug = useSyncExternalStore(noSubscription, slugInUrl, noSlugOnServer);
  const [picked, setPicked] = useState<number>();
  const active =
    picked ??
    Math.max(
      0,
      projects.findIndex((project) => project.slug === urlSlug),
    );
  const [more, setMore] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const current = projects[Math.min(active, projects.length - 1)];

  const checkFade = useCallback(() => {
    if (listRef.current) setMore(hasMoreBelow(listRef.current));
  }, []);

  const select = (index: number) => {
    const project = projects[index];
    if (index === active || !project) return;
    setPicked(index);
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, project.slug);
    window.history.replaceState(null, '', url);
  };

  // After every render, and whenever the window is resized.
  useLayoutEffect(checkFade);
  useEffect(() => {
    window.addEventListener('resize', checkFade);
    return () => window.removeEventListener('resize', checkFade);
  }, [checkFade]);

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

  if (!current) return null;
  const tabId = (project: ProjectView) => `project-tab-${project.number}`;

  return (
    <div
      className={cx('fit:flex hidden min-h-0 flex-1 items-stretch gap-20 [container-type:size]')}
    >
      <ol
        ref={listRef}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the board's tab pattern, an ordered list as the tablist (each <li> is role="presentation"); valid WAI-ARIA
        role="tablist"
        aria-orientation="vertical"
        aria-label={label}
        onKeyDown={onKeyDown}
        onScroll={checkFade}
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
                  'transition-[background-color] duration-150 ease-[ease]',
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
                    'transition-[color] duration-150 ease-[ease]',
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
        className={cx(
          'relative box-content flex min-h-0 w-[clamp(280px,calc((100cqh-220px)*16/9),58%)] min-w-[280px] flex-[0_1_auto] flex-col self-stretch border border-line bg-surface',
        )}
      >
        {/* A new key per project: the screenshot fades in on each selection. */}
        <ProjectDetails key={current.slug} project={current} fadeIn imageSizes={IMAGE_SIZES} />
      </aside>
    </div>
  );
}
