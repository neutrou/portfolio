import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AboutIntro } from './about-intro';
import { AboutProcess } from './about-process';

const accentWords = (container: HTMLElement) =>
  [...container.querySelectorAll('p .text-accent')].map((span) => span.textContent);

describe('AboutIntro', () => {
  it('is a section named by its h1, under the "01 · Who I am" label', () => {
    render(<AboutIntro locale="en" />);
    const section = screen.getByRole('region', {
      name: 'From the first sketch to the last deploy.',
    });
    expect(within(section).getByRole('heading', { level: 1 })).toHaveTextContent(
      'From the first sketch to the last deploy.',
    );
    expect(within(section).getByText('01 · Who I am')).toBeInTheDocument();
  });

  it('highlights the accent words of the three paragraphs', () => {
    const { container } = render(<AboutIntro locale="en" />);
    expect(container.querySelectorAll('p')).toHaveLength(3);
    expect(accentWords(container)).toEqual([
      '42',
      'real projects',
      'teams',
      'production code',
      'public health administration',
      'helping',
      'climbing',
      'coffee',
      'good music',
    ]);
  });

  it('breaks the second paragraph before "I like explaining" on desktop only', () => {
    const { container } = render(<AboutIntro locale="en" />);
    const paragraph = container.querySelectorAll('p')[1];
    const lineBreak = paragraph?.querySelector('br');
    expect(lineBreak).toHaveClass('max-md:hidden');
    expect(lineBreak?.nextSibling?.textContent).toBe(' ');
    expect(paragraph).toHaveTextContent(
      "Luxembourg's public health administration. I like explaining technical choices",
    );
  });

  it('"Let\'s talk" goes to the contact section; "Download CV" is disabled while there is no CV', () => {
    render(<AboutIntro locale="en" />);
    expect(screen.getByRole('link', { name: "Let's talk" })).toHaveAttribute('href', '#contact');
    expect(screen.getByRole('button', { name: 'Download CV' })).toBeDisabled();
  });

  it('shows the ScanHud, hidden from assistive technology', () => {
    const { container } = render(<AboutIntro locale="en" />);
    expect(
      container.querySelector('svg[viewBox="0 0 400 400"]')?.closest('[aria-hidden="true"]'),
    ).not.toBeNull();
  });

  it('in French', () => {
    const { container } = render(<AboutIntro locale="fr" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Du premier croquis au dernier déploiement.',
    );
    expect(screen.getByText('01 · Qui je suis')).toBeInTheDocument();
    expect(accentWords(container)).toContain('administration de la santé publique');
    expect(screen.getByRole('link', { name: 'Parlons-en' })).toHaveAttribute('href', '#contact');
    expect(screen.getByRole('button', { name: 'Télécharger mon CV' })).toBeDisabled();
  });
});

describe('AboutProcess', () => {
  it('is a section named by its h2, under the "02 · How I work" label', () => {
    render(<AboutProcess locale="en" />);
    const section = screen.getByRole('region', { name: 'One step at a time.' });
    expect(within(section).getByText('02 · How I work')).toBeInTheDocument();
  });

  it('lists the steps in order, numbered by position, each titled by an h3', () => {
    render(<AboutProcess locale="en" />);
    const steps = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(steps.map((step) => step.firstElementChild?.textContent)).toEqual(['01', '02', '03']);
    expect(
      steps.map((step) => within(step).getByRole('heading', { level: 3 }).textContent),
    ).toEqual([
      'I listen to your story first.',
      'You watch it take shape.',
      'Never left guessing.',
    ]);
    expect(steps[2]).toHaveTextContent("Regular updates on what's done");
  });

  it('in French', () => {
    render(<AboutProcess locale="fr" />);
    expect(screen.getByRole('region', { name: 'Une étape à la fois.' })).toBeInTheDocument();
    expect(screen.getByText('02 · Ma façon de travailler')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent(
      "J'écoute d'abord votre histoire.",
    );
  });
});
