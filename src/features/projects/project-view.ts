import type { StaticImageData } from 'next/image';
import type { Project } from '@/content/schemas/project';
import type { ProjectContext } from '@/content/schemas/project-contexts';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

/* Plain, localized data: client islands get only what they render. */
export type ProjectView = {
  slug: string;
  number: string;
  title: string;
  category: string;
  context: ProjectContext;
  facts: string;
  description: string;
  stack: string[];
  stackAriaLabel: string;
  image?: StaticImageData | undefined;
  placeholder: string;
};

export function toProjectView(project: Project, locale: Locale): ProjectView {
  const t = getDictionary(locale).projects;
  const number = String(project.number).padStart(2, '0');
  const team =
    project.teamSize === 1 ? t.solo : t.team.replace('{count}', String(project.teamSize));
  return {
    slug: project.slug,
    number,
    title: project.title[locale],
    category: t.categories[project.category],
    context: project.context,
    facts: [t.contexts[project.context], project.year, team].join(' · '),
    description: project.description[locale],
    stack: project.stack,
    stackAriaLabel: t.stackAriaLabel,
    image: project.image,
    placeholder: t.screenshotPlaceholder.replace('{number}', number),
  };
}
