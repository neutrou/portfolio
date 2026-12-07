import { useSyncExternalStore } from 'react';
import { type ProjectContext, toProjectContext } from '@/content/schemas/project-contexts';

/*
 * The Projects page state, kept in the URL query so it survives a language
 * switch (the switcher keeps the query), a refresh and a shared link:
 *   - `context`: the filter (`production`, `scratch`; absent or unknown = all);
 *   - `project`: the selected project's slug (the one-screen list).
 * Changed in place (`history.replaceState`, no history entry). The chips, the
 * list and the cards are separate islands; each reads the query while
 * rendering, so a page a language switch lands on is right from its first
 * frame. The pre-built HTML knows no URL: it shows all projects, the first
 * selected, until hydration.
 */

const CHANGE = 'projects-query-change';

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener('popstate', onChange);
  };
}

const noParamOnServer = () => null;

function useQueryParam(name: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name),
    noParamOnServer,
  );
}

/** The filter in the URL; null when there is none (all projects). */
export const useContextFilter = (): ProjectContext | null =>
  toProjectContext(useQueryParam('context'));

/** The selected project's slug in the URL, if any. */
export const useSelectedSlug = (): string | null => useQueryParam('project');

/** Sets (string) or removes (null) query parameters, keeping the others and the hash. */
export function replaceQuery(changes: { context?: string | null; project?: string | null }) {
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(changes)) {
    if (value === null || value === undefined) url.searchParams.delete(name);
    else url.searchParams.set(name, value);
  }
  window.history.replaceState(null, '', url);
  window.dispatchEvent(new Event(CHANGE));
}

/** The projects a filter keeps, in order. */
export const filterProjects = <T extends { context: ProjectContext }>(
  projects: readonly T[],
  context: ProjectContext | null,
): T[] => (context ? projects.filter((project) => project.context === context) : [...projects]);
