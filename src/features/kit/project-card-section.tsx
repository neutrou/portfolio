import type { Project } from '@/content/schemas/project';
import { ProjectDetails } from '@/features/projects/project-details';
import { toProjectView } from '@/features/projects/project-view';
import type { Locale } from '@/i18n/config';
import { KitCaption, KitSection } from './kit-section';

/* The board's placeholder copy, solo and in a team. */
const sample = (overrides: Partial<Project> & Pick<Project, 'slug' | 'number'>): Project => ({
  category: 'web-app',
  context: 'production',
  year: 2026,
  team: 1,
  title: { en: '[Project name]', fr: '[Project name]' },
  description: {
    en: '[What it does, the problem it solved, and your role in one or two sentences.]',
    fr: '[What it does, the problem it solved, and your role in one or two sentences.]',
  },
  stack: ['TypeScript', 'Next.js', 'PostgreSQL'],
  ...overrides,
});

const SOLO = sample({ slug: 'kit-solo', number: 1 });
const TEAM = sample({ slug: 'kit-team', number: 6, context: 'scratch', team: 3, year: 2024 });

const CARD = 'flex flex-col border border-line bg-surface';

export function ProjectCardSection({ locale }: { locale: Locale }) {
  return (
    <KitSection
      id="project-card"
      title="Project card"
      description="features/projects/project-details.tsx, from content/projects.ts. The desktop preview (no number) and the mobile card (number before the name). Without a screenshot, the hatched placeholder with the project number. Key facts: context · year · Solo / Team of N."
    >
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,360px),1fr))] gap-5 md:gap-7">
        {[
          { caption: 'preview (desktop), solo', project: SOLO, numbered: false },
          { caption: 'card (mobile), team of 3', project: TEAM, numbered: true },
        ].map(({ caption, project, numbered }) => (
          <li key={project.slug} data-testid={project.slug} className="flex flex-col">
            <article className={CARD}>
              <ProjectDetails
                project={toProjectView(project, locale)}
                numbered={numbered}
                imageSizes="400px"
              />
            </article>
            <KitCaption name={caption} />
          </li>
        ))}
      </ul>
    </KitSection>
  );
}
