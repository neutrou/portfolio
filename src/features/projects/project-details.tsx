import Image from 'next/image';
import { Tag } from '@/components/ui/tag';
import { cx } from '@/lib/cx';
import type { ProjectView } from './project-view';

/*
 * The inside of a project card, from the Projects board's preview card: a
 * 16:9 screenshot, then the name, the key facts line, the description and the
 * stack. Used by the desktop preview (project-index.tsx) and, with the number
 * before the name, by the mobile cards (project-cards.tsx). The caller draws
 * the card itself (border, background, flex column).
 *
 * The screenshot area is sized by its 16:9 box, never by the image, so
 * nothing moves when an image loads. Content-box, as on the board: its bottom
 * border sits under the 16:9 area. Without an image yet, the hatched
 * placeholder.
 */

type ProjectDetailsProps = {
  project: ProjectView;
  /** Mobile cards: the number before the name. */
  numbered?: boolean;
  /** Desktop preview: the screenshot fades in (each new selection remounts it). */
  fadeIn?: boolean;
  /** The screenshot's `sizes`. */
  imageSizes: string;
};

export function ProjectDetails({
  project,
  numbered = false,
  fadeIn = false,
  imageSizes,
}: ProjectDetailsProps) {
  const title = (
    <h2 className="font-display text-22 leading-[1.2] font-semibold">{project.title}</h2>
  );

  return (
    <>
      <div className="hatch border-line bg-surface-2 relative box-content aspect-16/9 flex-none border-b">
        <div
          className={cx(
            'absolute inset-0 flex items-center justify-center',
            fadeIn && 'animate-shot-in',
          )}
        >
          {project.image ? (
            <Image
              src={project.image}
              alt=""
              fill
              sizes={imageSizes}
              placeholder={project.image.blurDataURL ? 'blur' : 'empty'}
              className="object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="text-12 text-fg-subtle tracking-8 font-mono uppercase"
            >
              {project.placeholder}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 px-5 pt-4.5 pb-3">
        {numbered ? (
          <div className="flex items-baseline gap-3">
            <span className="text-12 text-accent font-mono">{project.number}</span>
            {title}
          </div>
        ) : (
          title
        )}
        <p className="text-12 text-fg-subtle tracking-6 font-mono uppercase">{project.facts}</p>
        <p className="text-14 text-fg-muted leading-[1.55]">{project.description}</p>
        <ul aria-label={project.stackLabel} className="flex flex-wrap gap-1.5">
          {project.stack.map((item) => (
            <Tag key={item} variant="stack" as="li">
              {item}
            </Tag>
          ))}
        </ul>
      </div>
    </>
  );
}
