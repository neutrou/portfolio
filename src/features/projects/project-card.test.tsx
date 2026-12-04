import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Project } from '@/content/schemas/project';
import { ProjectCard } from './project-card';

const base: Project = {
  slug: 'portfolio',
  number: 2,
  category: 'open-source',
  title: { en: 'Portfolio', fr: 'Portfolio' },
  description: { en: 'This site.', fr: 'Ce site.' },
  stack: ['Next.js', 'TypeScript'],
  liveUrl: 'https://valgrant.dev',
  sourceUrl: 'https://github.com/neutrou/portfolio',
};

const { liveUrl: _, sourceUrl: __, ...internal } = base;
const image = {
  src: '/_next/static/media/portfolio.png',
  width: 1600,
  height: 1000,
  blurDataURL: 'data:image/png;base64,iVBORw0KGgo=',
};

describe('ProjectCard', () => {
  it('shows the number, title, description and category', () => {
    render(<ProjectCard project={base} locale="en" />);
    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('data-anchor', 'project-portfolio');
    expect(within(card).getByRole('heading', { level: 2, name: 'Portfolio' })).toBeInTheDocument();
    expect(within(card).getByText('02')).toBeInTheDocument();
    expect(within(card).getByText('This site.')).toBeInTheDocument();
    expect(within(card).getByText('Open source')).toBeInTheDocument();
  });

  it('lists the stack under an accessible name', () => {
    render(<ProjectCard project={base} locale="en" />);
    const list = screen.getByRole('list', { name: 'Tech stack' });
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Next.js', 'TypeScript']);
  });

  it('names each link after its project, starting with the visible label', () => {
    render(<ProjectCard project={base} locale="en" />);
    expect(screen.getByRole('link', { name: 'Live site (Portfolio)' })).toHaveAttribute(
      'href',
      'https://valgrant.dev',
    );
    expect(screen.getByRole('link', { name: 'Source (Portfolio)' })).toHaveAttribute(
      'href',
      'https://github.com/neutrou/portfolio',
    );
  });

  it('renders only the links the project has', () => {
    const { sourceUrl: _source, ...liveOnly } = base;
    render(<ProjectCard project={liveOnly} locale="en" />);
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: /^Live site/ })).toBeInTheDocument();
  });

  it('has no link row at all without links (an internal tool)', () => {
    const { container } = render(<ProjectCard project={internal} locale="en" />);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    // The stack list is the last block: nothing follows it.
    expect(screen.getByRole('list').nextElementSibling).toBeNull();
    expect(container.querySelector('svg')).toBeNull();
  });

  it('shows the placeholder, hidden from assistive tech, until a screenshot is added', () => {
    render(<ProjectCard project={base} locale="en" />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('[Screenshot]')).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the screenshot as a decorative image once added', () => {
    const { container } = render(<ProjectCard project={{ ...base, image }} locale="en" />);
    expect(screen.queryByText('[Screenshot]')).toBeNull();
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('alt', '');
    expect(img?.getAttribute('sizes')).toBeTruthy();
  });

  it('speaks French', () => {
    render(<ProjectCard project={{ ...base, category: 'web-app' }} locale="fr" />);
    expect(screen.getByText('Application web')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Technologies' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Site en ligne (Portfolio)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Code source (Portfolio)' })).toBeInTheDocument();
    expect(screen.getByText("[Capture d'écran]")).toBeInTheDocument();
  });
});
