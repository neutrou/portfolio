import Image from 'next/image';
import { ExternalLinkIcon } from '@/components/ui/icons';
import { Tag } from '@/components/ui/tag';
import type { Project } from '@/content/schemas/project';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { cx } from '@/lib/cx';

/*
 * One project, from the Projects boards (desktop from md, mobile below) and
 * the ProjectCard board. Fills its grid cell.
 *
 * Screenshot: 16:10, with the category badge on top. Without an image yet,
 * the board's hatched "[Screenshot]" placeholder.
 * Links: only those the project has; none means no link row at all. Desktop:
 * text links in a row at the bottom; mobile: two bordered 48px buttons.
 * Hover (desktop board only, mouse only): border brightens and the card lifts
 * 3px (no lift under reduced motion).
 * Sized like the boards, which render content-box: the screenshot's border
 * sits under its 16:10 area, the mobile links' borders around their 48px.
 */

type ProjectCardProps = {
  project: Project;
  locale: Locale;
  /** The screenshot's `sizes`, from the grid that holds the card. */
  imageSizes?: string;
};

const LINK = cx(
  'inline-flex items-center justify-center gap-2',
  'box-content min-h-12 border border-line',
  'md:min-h-11 md:justify-start md:border-0',
);

export function ProjectCard({
  project,
  locale,
  imageSizes = '(min-width: 768px) 400px, 100vw',
}: ProjectCardProps) {
  const t = getDictionary(locale).projects;
  const title = project.title[locale];
  const links = [
    { href: project.liveUrl, label: t.live },
    { href: project.sourceUrl, label: t.source },
  ].filter((link): link is { href: string; label: string } => Boolean(link.href));

  return (
    <article
      data-anchor={`project-${project.slug}`}
      className={cx(
        'flex flex-col border border-line bg-surface',
        'md:transition-[border-color,translate] md:duration-200 md:ease-[ease]',
        'md:hover:border-line-strong md:motion-safe:hover:-translate-y-0.75',
      )}
    >
      <div className="hatch border-line bg-surface-2 relative box-content flex aspect-16/10 items-center justify-center border-b">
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
            className="text-11 text-fg-subtle tracking-8 md:text-12 font-mono uppercase"
          >
            {t.screenshotPlaceholder}
          </span>
        )}
        <Tag variant="category" className="absolute top-3 left-3 md:top-3.5 md:left-3.5">
          {t.categories[project.category]}
        </Tag>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 md:gap-3.5 md:p-6">
        <div className="flex items-baseline gap-3 md:gap-3.5">
          <span className="text-12 text-accent md:text-13 font-mono">
            {String(project.number).padStart(2, '0')}
          </span>
          <h2 className="font-display text-22 md:text-24 leading-[1.2] font-semibold">{title}</h2>
        </div>
        <p className="text-15 text-fg-muted leading-[1.6]">{project.description[locale]}</p>
        <ul aria-label={t.stack} className="flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <Tag key={item} variant="stack" as="li">
              {item}
            </Tag>
          ))}
        </ul>
        {links.length > 0 ? (
          <div
            className={cx(
              'grid grid-cols-2 gap-2.5 pt-1.5 font-mono text-12 uppercase tracking-6',
              'md:mt-auto md:flex md:gap-6 md:pt-2.5 md:text-13',
            )}
          >
            {links.map(({ href, label }) => (
              <a key={label} href={href} aria-label={`${label} (${title})`} className={LINK}>
                {label}
                <ExternalLinkIcon size={14} />
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
