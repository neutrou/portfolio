import type { Project } from '@/content/schemas/project';
import { ProjectCard } from '@/features/projects/project-card';
import type { Locale } from '@/i18n/config';
import { KitCaption, KitSection } from './kit-section';

/* The board's placeholder copy, in the three link states a card can have. */
const sample = (overrides: Partial<Project> & Pick<Project, 'slug' | 'number'>): Project => ({
  category: 'web-app',
  title: { en: '[Project name]', fr: '[Project name]' },
  description: {
    en: '[What it does, the problem it solved, and your role in one or two sentences.]',
    fr: '[What it does, the problem it solved, and your role in one or two sentences.]',
  },
  stack: ['TypeScript', 'Next.js', 'PostgreSQL'],
  ...overrides,
});

const SAMPLES = [
  {
    caption: 'liveUrl + sourceUrl',
    project: sample({
      slug: 'kit-both-links',
      number: 1,
      liveUrl: 'https://example.com',
      sourceUrl: 'https://github.com/',
    }),
  },
  {
    caption: 'liveUrl only',
    project: sample({
      slug: 'kit-live-only',
      number: 2,
      category: 'interface',
      liveUrl: 'https://example.com',
    }),
  },
  {
    caption: 'no links: no link row',
    project: sample({ slug: 'kit-no-links', number: 3, category: 'open-source' }),
  },
];

export function ProjectCardSection({ locale }: { locale: Locale }) {
  return (
    <KitSection
      id="project-card"
      title="Project card"
      description="features/projects/project-card.tsx, from content/projects.ts. Without a screenshot it shows the hatched [Screenshot] placeholder. Desktop: text links, hover lifts the card 3px and brightens its border (mouse only, no lift under reduced motion). Mobile: bordered 48px link buttons, no hover. Shown in the Projects grid."
    >
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,360px),1fr))] gap-5 md:gap-7">
        {SAMPLES.map(({ caption, project }) => (
          <li key={project.slug} data-testid={project.slug} className="flex flex-col">
            <ProjectCard project={project} locale={locale} />
            <KitCaption name={caption} />
          </li>
        ))}
      </ul>
    </KitSection>
  );
}
