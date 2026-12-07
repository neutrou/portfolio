import { useSyncExternalStore } from 'react';
import { type ProjectContext, toProjectContext } from '@/content/schemas/project-contexts';

/*
 * The Projects page state (`?context=` filter, `?project=` selection) lives in
 * the URL, so it survives a language switch, a refresh and a shared link. It
 * is read while rendering, not in an effect: a page a language switch lands
 * on is right from its first frame. The static HTML knows no URL, so it shows
 * all projects until hydration.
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

export const useContextFilter = (): ProjectContext | null =>
  toProjectContext(useQueryParam('context'));

export const useSelectedSlug = (): string | null => useQueryParam('project');

export function replaceQuery(changes: { context?: string | null; project?: string | null }) {
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(changes)) {
    if (value === null || value === undefined) url.searchParams.delete(name);
    else url.searchParams.set(name, value);
  }
  window.history.replaceState(null, '', url);
  window.dispatchEvent(new Event(CHANGE));
}

export const filterProjects = <T extends { context: ProjectContext }>(
  projects: readonly T[],
  context: ProjectContext | null,
): T[] => (context ? projects.filter((project) => project.context === context) : [...projects]);
