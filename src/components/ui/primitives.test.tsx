import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ALL_CORNERS, CornerBrackets, DIAGONAL_CORNERS } from './corner-brackets';
import { Eyebrow } from './eyebrow';
import { ExternalLinkIcon } from './icons';
import { Panel } from './panel';
import { SectionHeader } from './section-header';
import { Tag } from './tag';

describe('CornerBrackets', () => {
  it.each([
    ['all four', ALL_CORNERS],
    ['the diagonal pair', DIAGONAL_CORNERS],
    ['top-right only', ['top-right'] as const],
  ])('draws %s, hidden from assistive tech', (_label, corners) => {
    const { container } = render(<CornerBrackets corners={corners} color="accent" />);
    const marks = container.querySelectorAll('[data-corner]');
    expect([...marks].map((mark) => mark.getAttribute('data-corner'))).toEqual([...corners]);
    for (const mark of marks) expect(mark).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Tag', () => {
  it('renders stack tags as list items when asked', () => {
    render(
      <ul aria-label="Tech stack">
        <Tag variant="stack" as="li">
          TypeScript
        </Tag>
      </ul>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent('TypeScript');
  });

  it('renders a category badge as a span by default', () => {
    render(<Tag variant="category">Web app</Tag>);
    expect(screen.getByText('Web app').tagName).toBe('SPAN');
  });
});

describe('Panel', () => {
  it('renders the requested landmark with its label', () => {
    render(
      <Panel as="section" aria-label="Contact">
        Hi
      </Panel>,
    );
    expect(screen.getByRole('region', { name: 'Contact' })).toHaveTextContent('Hi');
  });
});

describe('Eyebrow', () => {
  it('renders as the requested element', () => {
    render(<Eyebrow as="h3">Elsewhere</Eyebrow>);
    expect(screen.getByRole('heading', { level: 3, name: 'Elsewhere' })).toBeInTheDocument();
  });
});

describe('SectionHeader', () => {
  it('renders "NN · Label" above a heading that can label its section', () => {
    render(
      <section aria-labelledby="how-title">
        <SectionHeader
          index="02"
          label="How I work"
          title="One step at a time."
          titleId="how-title"
        />
      </section>,
    );
    expect(screen.getByText('02 · How I work')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'One step at a time.' })).toHaveAttribute(
      'id',
      'how-title',
    );
    expect(screen.getByRole('region', { name: 'One step at a time.' })).toBeInTheDocument();
  });

  it('can be the page title', () => {
    render(
      <SectionHeader
        as="h1"
        index="01"
        label="Who I am"
        title="From the first sketch"
        titleId="t"
      />,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('From the first sketch');
  });
});

describe('ExternalLinkIcon', () => {
  it('is decorative', () => {
    const { container } = render(<ExternalLinkIcon size={14} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
