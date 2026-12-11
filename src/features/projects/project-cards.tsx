'use client';

import { ProjectDetails } from './project-details';
import type { ProjectView } from './project-view';
import { ProjectsEmpty } from './projects-empty';
import { filterProjects, useContextFilter } from './projects-query';

const IMAGE_SIZES =
  '(min-width: 1344px) 1216px, (min-width: 768px) calc(100vw - 64px), calc(100vw - 32px)';

type ProjectCardsProps = {
  projects: ProjectView[];
  noMatchLabel: string;
};

export function ProjectCards({ projects: all, noMatchLabel }: ProjectCardsProps) {
  const projects = filterProjects(all, useContextFilter());
  return (
    <div className="fit:hidden flex flex-col gap-5">
      {projects.length === 0 && <ProjectsEmpty label={noMatchLabel} />}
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
