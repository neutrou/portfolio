import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Project } from '@/content/schemas/project';
import { ProjectCards } from './project-cards';
import { ProjectIndex } from './project-index';
import { toProjectView } from './project-view';
import { ProjectsCta } from './projects-cta';
import { ProjectsTitle } from './projects-title';

const project = (slug: string, number: number, overrides: Partial<Project> = {}): Project => ({
  slug,
  number,
  category: 'web-app',
  context: 'production',
  year: 2026,
  team: 1,
  title: { en: `Title ${number}`, fr: `Titre ${number}` },
  description: { en: `Description ${number}.`, fr: `Description ${number}.` },
  stack: ['TypeScript'],
  ...overrides,
});

const views = (locale: 'en' | 'fr' = 'en') =>
  [project('a', 1), project('b', 2, { context: 'scratch', team: 3 }), project('c', 3)].map((p) =>
    toProjectView(p, locale),
  );

describe('toProjectView', () => {
  it.each([
    ['en', 1, 'In production · 2026 · Solo'],
    ['en', 4, 'In production · 2026 · Team of 4'],
    ['fr', 1, 'En production · 2026 · Solo'],
    ['fr', 2, 'En production · 2026 · Équipe de 2'],
  ] as const)('%s, team of %i: "%s"', (locale, team, facts) => {
    expect(toProjectView(project('a', 1, { team }), locale).facts).toBe(facts);
  });

  it('pads the number and puts it in the placeholder', () => {
    const view = toProjectView(project('a', 7), 'fr');
    expect(view.number).toBe('07');
    expect(view.placeholder).toBe("[Capture d'écran 07]");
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
  const renderIndex = () => render(<ProjectIndex projects={views()} label="Projects" />);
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
      window.history.replaceState(null, '', '/en/projects?context=production#x');
      renderIndex();
      fireEvent.click(tabs()[1] as HTMLElement);
      expect(window.location.search).toBe('?context=production&project=b');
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

describe('ProjectCards', () => {
  it('one card per project, in order, numbered, with its anchor and no links', () => {
    render(<ProjectCards projects={views('fr')} />);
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
