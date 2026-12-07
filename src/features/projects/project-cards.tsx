'use client';

import { ProjectDetails } from './project-details';
import type { ProjectView } from './project-view';
import { ProjectsEmpty } from './projects-empty';
import { filterProjects, useContextFilter } from './projects-query';

/*
 * The Projects cards, wherever the one-screen list and preview don't fit
 * (project-index.tsx): every project as a card, 20px apart, the page
 * scrolling. The cards take the desktop preview card's design, with the number
 * before the name. Filtered by the URL's filter (projects-query.ts); no
 * project matching it: a line instead.
 */

/* Full width minus the page padding (2 x 16px, from md 2 x 32px), at most the 1280px page. */
const IMAGE_SIZES =
  '(min-width: 1344px) 1216px, (min-width: 768px) calc(100vw - 64px), calc(100vw - 32px)';

type ProjectCardsProps = {
  projects: ProjectView[];
  /** Shown when no project matches the filter. */
  emptyLabel: string;
};

export function ProjectCards({ projects: all, emptyLabel }: ProjectCardsProps) {
  const projects = filterProjects(all, useContextFilter());
  return (
    <div className="fit:hidden flex flex-col gap-5">
      {projects.length === 0 && <ProjectsEmpty label={emptyLabel} />}
      {projects.map((project) => (
        <article
          key={project.slug}
          data-anchor={`project-${project.slug}`}
          className="border-line bg-surface flex flex-col border"
        >
          <ProjectDetails project={project} numbered imageSizes={IMAGE_SIZES} />
        </article>
      ))}
    </div>
  );
}
