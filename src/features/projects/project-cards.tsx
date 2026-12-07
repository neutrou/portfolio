import { ProjectDetails } from './project-details';
import type { ProjectView } from './project-view';

/*
 * The Projects cards, wherever the one-screen list and preview don't fit
 * (project-index.tsx): every project as a card, 20px apart, the page
 * scrolling. The cards take the desktop preview card's design, with the number
 * before the name.
 */

/* Full width minus the page padding (2 x 16px, from md 2 x 32px), at most the 1280px page. */
const IMAGE_SIZES =
  '(min-width: 1344px) 1216px, (min-width: 768px) calc(100vw - 64px), calc(100vw - 32px)';

export function ProjectCards({ projects }: { projects: ProjectView[] }) {
  return (
    <div className="fit:hidden flex flex-col gap-5">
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
