import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Project } from '@/content/schemas/project';
import { ProjectCards } from './project-cards';
import { ProjectFilter } from './project-filter';
import { ProjectIndex } from './project-index';
import { toProjectView } from './project-view';
import { ProjectsCta } from './projects-cta';
import { filterProjects } from './projects-query';
import { ProjectsTitle } from './projects-title';

const project = (slug: string, number: number, overrides: Partial<Project> = {}): Project => ({
  slug,
  number,
  category: 'web-app',
  context: 'production',
  year: 2026,
  teamSize: 1,
  title: { en: `Title ${number}`, fr: `Titre ${number}` },
  description: { en: `Description ${number}.`, fr: `Description ${number}.` },
  stack: ['TypeScript'],
  ...overrides,
});

const views = (locale: 'en' | 'fr' = 'en') =>
  [project('a', 1), project('b', 2, { context: 'scratch', teamSize: 3 }), project('c', 3)].map(
    (p) => toProjectView(p, locale),
  );

describe('toProjectView', () => {
  it.each([
    ['en', 1, 'In production · 2026 · Solo'],
    ['en', 4, 'In production · 2026 · Team of 4'],
    ['fr', 1, 'En production · 2026 · Solo'],
    ['fr', 2, 'En production · 2026 · Équipe de 2'],
  ] as const)('%s, team of %i: "%s"', (locale, team, facts) => {
    expect(toProjectView(project('a', 1, { teamSize: team }), locale).facts).toBe(facts);
  });

  it('pads the number, localizes the category and the placeholder', () => {
    const view = toProjectView(project('a', 7), 'fr');
    expect(view.number).toBe('07');
    expect(view.placeholder).toBe("[aucune capture d'écran]");
    expect(view.category).toBe('Application web');
  });
});

describe('ProjectsTitle', () => {
  it.each([
    ['en', 'Selected work', 'Projects'],
    ['fr', 'Travaux sélectionnés', 'Projets'],
  ] as const)('%s: kicker and title (h1), no intro', (locale, kicker, title) => {
    const { container } = render(<ProjectsTitle locale={locale} />);
    expect(screen.getByText(kicker)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(container.querySelector('p')).toBeNull();
  });
});

describe('ProjectIndex', () => {
  const renderIndex = () =>
    render(<ProjectIndex projects={views()} ariaLabel="Projects" noMatchLabel="Nothing" />);
  const tabs = () => screen.getAllByRole('tab');
  const panel = () => screen.getByRole('tabpanel');
  // Selecting writes to the URL: every test starts from a clean one.
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('is a named, vertical tablist with the first project selected', () => {
    renderIndex();
    const list = screen.getByRole('tablist', { name: 'Projects' });
    expect(list).toHaveAttribute('aria-orientation', 'vertical');
    expect(tabs().map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(tabs().map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
    expect(panel()).toHaveAttribute('id', 'preview');
    expect(panel()).toHaveAttribute('aria-labelledby', 'project-tab-01');
    expect(within(panel()).getByRole('heading', { level: 2 })).toHaveTextContent('Title 1');
  });

  it('rows show the number, name and category; the preview shows no number or category', () => {
    renderIndex();
    expect(tabs()[1]).toHaveTextContent('02Title 2Web app');
    expect(within(panel()).queryByText('01')).toBeNull();
    expect(within(panel()).queryByText('Web app')).toBeNull();
    expect(within(panel()).getByText('In production · 2026 · Solo')).toBeInTheDocument();
    expect(within(panel()).getByRole('list', { name: 'Tech stack' })).toBeInTheDocument();
    expect(within(panel()).queryByRole('link')).toBeNull();
  });

  it('selects on click and on focus, and moves the single Tab stop', () => {
    renderIndex();
    fireEvent.click(tabs()[1] as HTMLElement);
    expect(tabs()[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabs().map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
    expect(panel()).toHaveAttribute('aria-labelledby', 'project-tab-02');
    expect(within(panel()).getByText('From scratch · 2026 · Team of 3')).toBeInTheDocument();

    fireEvent.focus(tabs()[2] as HTMLElement);
    expect(panel()).toHaveAttribute('aria-labelledby', 'project-tab-03');
  });

  it('does not select on hover', () => {
    renderIndex();
    fireEvent.mouseEnter(tabs()[2] as HTMLElement);
    fireEvent.mouseOver(tabs()[2] as HTMLElement);
    expect(tabs()[2]).toHaveAttribute('aria-selected', 'false');
  });

  it.each([
    ['ArrowDown from the last wraps to the first', 2, 'ArrowDown', 0],
    ['ArrowUp from the first wraps to the last', 0, 'ArrowUp', 2],
    ['ArrowDown moves down', 0, 'ArrowDown', 1],
    ['End jumps to the last', 0, 'End', 2],
    ['Home jumps to the first', 2, 'Home', 0],
  ])('keyboard: %s', (_label, from, key, to) => {
    renderIndex();
    const start = tabs()[from] as HTMLElement;
    act(() => start.focus());
    expect(start).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(start, { key });
    expect(document.activeElement).toBe(tabs()[to]);
    expect(tabs()[to]).toHaveAttribute('aria-selected', 'true');
  });

  describe('the selection in the URL', () => {
    it('selecting writes ?project=<slug>, keeping the other parameters', () => {
      window.history.replaceState(null, '', '/en/projects?x=1#x');
      renderIndex();
      fireEvent.click(tabs()[1] as HTMLElement);
      expect(window.location.search).toBe('?x=1&project=b');
      expect(window.location.hash).toBe('#x');
    });

    it('the selected project is read back on mount', () => {
      window.history.replaceState(null, '', '/fr/projects?project=c');
      renderIndex();
      expect(tabs()[2]).toHaveAttribute('aria-selected', 'true');
      expect(panel()).toHaveAttribute('aria-labelledby', 'project-tab-03');
    });

    it('an unknown slug is ignored', () => {
      window.history.replaceState(null, '', '/en/projects?project=nope');
      renderIndex();
      expect(tabs()[0]).toHaveAttribute('aria-selected', 'true');
    });

    it('?context= filters the list; the selection falls back to its first project', () => {
      window.history.replaceState(null, '', '/en/projects?context=production&project=b');
      renderIndex();
      expect(tabs().map((tab) => tab.id)).toEqual(['project-tab-01', 'project-tab-03']);
      expect(tabs()[0]).toHaveAttribute('aria-selected', 'true');
      fireEvent.click(tabs()[1] as HTMLElement);
      expect(window.location.search).toBe('?context=production&project=c');
      expect(panel()).toHaveAttribute('aria-labelledby', 'project-tab-03');
    });

    it('an unknown context is no filter', () => {
      window.history.replaceState(null, '', '/en/projects?context=nope');
      renderIndex();
      expect(tabs()).toHaveLength(3);
    });

    it('no project matching: a line instead of the list and the preview', () => {
      window.history.replaceState(null, '', '/en/projects?context=scratch');
      render(
        <ProjectIndex
          projects={[views()[0]] as ReturnType<typeof views>}
          ariaLabel="Projects"
          noMatchLabel="Nothing"
        />,
      );
      expect(screen.getByText('Nothing')).toBeInTheDocument();
      expect(screen.queryByRole('tablist')).toBeNull();
      expect(screen.queryByRole('tabpanel')).toBeNull();
    });

    it('nothing is written until the selection changes', () => {
      window.history.replaceState(null, '', '/en/projects');
      renderIndex();
      act(() => (tabs()[0] as HTMLElement).focus());
      expect(window.location.search).toBe('');
    });
  });

  it('ignores other keys', () => {
    renderIndex();
    const first = tabs()[0] as HTMLElement;
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(first);
  });
});

describe('ProjectFilter', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  const renderFilter = () =>
    render(
      <ProjectFilter
        options={[
          { value: null, label: 'All' },
          { value: 'production', label: 'In production' },
          { value: 'scratch', label: 'From scratch' },
        ]}
        projectContexts={['production', 'scratch', 'production']}
        labels={{
          ariaLabel: 'Filter projects',
          noMatch: 'No projects here yet',
          shownCount: '{count} projects',
          shownCountOne: '1 project',
        }}
      />,
    );
  const chip = (name: string) => screen.getByRole('button', { name });

  it('a named group of toggle chips, "All" pressed with no filter', () => {
    renderFilter();
    expect(screen.getByRole('group', { name: 'Filter projects' })).toBeInTheDocument();
    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(screen.getByRole('status')).toHaveTextContent('3 projects');
  });

  it('picking a chip writes ?context= and drops the selection; "All" removes it', () => {
    window.history.replaceState(null, '', '/en/projects?project=a#top');
    renderFilter();
    fireEvent.click(chip('From scratch'));
    expect(window.location.search).toBe('?context=scratch');
    expect(window.location.hash).toBe('#top');
    expect(chip('From scratch')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('1 project');
    fireEvent.click(chip('In production'));
    expect(screen.getByRole('status')).toHaveTextContent('2 projects');
    fireEvent.click(chip('All'));
    expect(window.location.search).toBe('');
    expect(chip('All')).toHaveAttribute('aria-pressed', 'true');
  });

  it('picking the pressed chip changes nothing', () => {
    window.history.replaceState(null, '', '/en/projects?project=a');
    renderFilter();
    fireEvent.click(chip('All'));
    expect(window.location.search).toBe('?project=a');
  });

  it('says when nothing matches', () => {
    render(
      <ProjectFilter
        options={[{ value: 'scratch', label: 'From scratch' }]}
        projectContexts={['production']}
        labels={{
          ariaLabel: 'g',
          noMatch: 'No projects here yet',
          shownCount: '{count}',
          shownCountOne: '1',
        }}
      />,
    );
    fireEvent.click(chip('From scratch'));
    expect(screen.getByRole('status')).toHaveTextContent('No projects here yet');
  });
});

describe('filterProjects', () => {
  const list = [{ context: 'production' }, { context: 'scratch' }] as const;
  it('keeps the matching projects, in order; no filter keeps all', () => {
    expect(filterProjects(list, 'scratch')).toEqual([{ context: 'scratch' }]);
    expect(filterProjects(list, null)).toEqual(list);
  });
});

describe('ProjectCards', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('filtered by ?context=; a line when nothing matches', () => {
    window.history.replaceState(null, '', '/en/projects?context=scratch');
    const { rerender } = render(<ProjectCards projects={views()} noMatchLabel="Nothing" />);
    expect(screen.getAllByRole('article').map((card) => card.dataset['anchor'])).toEqual([
      'project-b',
    ]);
    rerender(
      <ProjectCards projects={[views()[0]] as ReturnType<typeof views>} noMatchLabel="Nothing" />,
    );
    expect(screen.queryByRole('article')).toBeNull();
    expect(screen.getByText('Nothing')).toBeInTheDocument();
  });

  it('one card per project, in order, numbered, with its anchor and no links', () => {
    render(<ProjectCards projects={views('fr')} noMatchLabel="Rien" />);
    const cards = screen.getAllByRole('article');
    expect(cards.map((card) => card.dataset['anchor'])).toEqual([
      'project-a',
      'project-b',
      'project-c',
    ]);
    const first = cards[0] as HTMLElement;
    expect(within(first).getByRole('heading', { level: 2 })).toHaveTextContent('Titre 1');
    expect(within(first).getByText('01')).toBeInTheDocument();
    expect(within(first).getByText('En production · 2026 · Solo')).toBeInTheDocument();
    expect(within(first).queryByText('Application web')).toBeNull();
    expect(within(first).queryByRole('link')).toBeNull();
  });
});

describe('ProjectsCta', () => {
  it.each([
    ['en', 'Have a project in mind?', 'Get in touch'],
    ['fr', 'Un projet en tête ?', 'Me contacter'],
  ] as const)('%s: links to the contact section of About', (locale, title, cta) => {
    render(<ProjectsCta locale={locale} />);
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: cta })).toHaveAttribute(
      'href',
      `/${locale}/about#contact`,
    );
  });
});
