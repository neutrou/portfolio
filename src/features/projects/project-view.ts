import type { StaticImageData } from 'next/image';
import type { Project } from '@/content/schemas/project';
import type { ProjectContext } from '@/content/schemas/project-contexts';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

/**
 * One project as the page shows it, in one locale: plain data, so the client
 * list (project-index.tsx) gets only what it renders.
 */
export type ProjectView = {
  slug: string;
  /** "01" */
  number: string;
  title: string;
  category: string;
  /** What the filter matches. */
  context: ProjectContext;
  /** "In production · 2026 · Solo" */
  facts: string;
  description: string;
  stack: string[];
  /** Accessible name of the stack list. */
  stackLabel: string;
  image?: StaticImageData | undefined;
  /** "[Screenshot 01]", shown while there's no image. */
  placeholder: string;
};

export function toProjectView(project: Project, locale: Locale): ProjectView {
  const t = getDictionary(locale).projects;
  const number = String(project.number).padStart(2, '0');
  const team = project.team === 1 ? t.solo : t.team.replace('{count}', String(project.team));
  return {
    slug: project.slug,
    number,
    title: project.title[locale],
    category: t.categories[project.category],
    context: project.context,
    facts: [t.contexts[project.context], project.year, team].join(' · '),
    description: project.description[locale],
    stack: project.stack,
    stackLabel: t.stack,
    image: project.image,
    placeholder: t.screenshotPlaceholder.replace('{number}', number),
  };
}
