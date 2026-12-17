import Image from 'next/image';
import { StackTag } from '@/components/ui/stack-tag';
import { cx } from '@/lib/cx';
import type { ProjectView } from './project-view';

/*
 * The screenshot area is sized by its 16:9 box, never by the image, so nothing
 * moves when an image loads. In a short window it gives its height to the text,
 * which would otherwise run past the card.
 */

type ProjectDetailsProps = {
  project: ProjectView;
  numbered?: boolean;
  fadeIn?: boolean;
  imageSizes: string;
  eagerImage?: boolean;
};

export function ProjectDetails({
  project,
  numbered = false,
  fadeIn = false,
  imageSizes,
  eagerImage = false,
}: ProjectDetailsProps) {
  const title = (
    <h2 className="font-display text-22 leading-[1.2] font-semibold">{project.title}</h2>
  );

  return (
    <>
      <div className="hatch border-line bg-surface-2 relative box-content aspect-16/9 min-h-0 flex-initial border-b">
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
              loading={eagerImage ? 'eager' : 'lazy'}
              fetchPriority={eagerImage ? 'high' : 'auto'}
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
        <ul aria-label={project.stackAriaLabel} className="flex flex-wrap gap-1.5">
          {project.stack.map((item) => (
            <StackTag key={item}>{item}</StackTag>
          ))}
        </ul>
      </div>
    </>
  );
}
