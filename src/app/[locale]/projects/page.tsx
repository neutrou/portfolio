import type { Metadata, ResolvingMetadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { projects } from '@/content';
import { projectContexts } from '@/content/schemas/project-contexts';
import { ProjectCards } from '@/features/projects/project-cards';
import { ProjectFilter } from '@/features/projects/project-filter';
import { ProjectIndex } from '@/features/projects/project-index';
import { toProjectView } from '@/features/projects/project-view';
import { ProjectsCta } from '@/features/projects/projects-cta';
import { ProjectsTitle } from '@/features/projects/projects-title';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeParam } from '@/i18n/locale-param';
import { buildMetadata } from '@/lib/metadata';

export async function generateMetadata(
  { params }: PageProps<'/[locale]/projects'>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const locale = await localeParam(params);
  const dictionary = getDictionary(locale);
  return buildMetadata({
    locale,
    path: '/projects',
    title: dictionary.nav.projects,
    description: dictionary.metaDescriptions.projects,
    inherited: await parent,
  });
}

export default async function Projects({ params }: PageProps<'/[locale]/projects'>) {
  const locale = await localeParam(params);
  const views = projects.map((project) => toProjectView(project, locale));
  const dictionary = getDictionary(locale);
  const t = dictionary.projectsPage;

  return (
    // Wide and tall enough (`fit`): exactly one screen, only the project list
    // scrolls. Otherwise a normal scrolling page. In `fit` the wrapper doesn't
    // flex: a flexed height is indefinite when Chrome resolves the preview's
    // container units (`cqh`), which then read 0.
    <div className="fit:h-screen fit:flex-none fit:overflow-hidden flex flex-1 flex-col">
      <Header locale={locale} currentPage="projects" />
      <main
        id="main"
        tabIndex={-1}
        className="max-w-page mx-auto flex min-h-0 w-full flex-1 flex-col gap-7 px-4 pt-7 md:gap-5 md:px-8 md:pt-0"
      >
        <ProjectsTitle
          locale={locale}
          filter={
            <ProjectFilter
              options={[
                { value: null, label: t.filterAll },
                ...projectContexts.map((value) => ({
                  value,
                  label: dictionary.projects.contexts[value],
                })),
              ]}
              projectContexts={views.map((view) => view.context)}
              labels={{
                ariaLabel: t.filterAriaLabel,
                noMatch: t.noMatch,
                shownCount: t.shownCount,
                shownCountOne: t.shownCountOne,
              }}
            />
          }
        />
        <ProjectIndex projects={views} ariaLabel={t.title} noMatchLabel={t.noMatch} />
        <ProjectCards projects={views} noMatchLabel={t.noMatch} />
        <ProjectsCta locale={locale} />
      </main>
      <Footer locale={locale} topBorder={false} />
    </div>
  );
}
