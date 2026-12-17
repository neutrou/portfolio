import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Availability } from '@/content/schemas/availability';
import { colors } from '@/styles/tokens';
import type { FontMetrics } from './font-metrics';
import { OgImage } from './og-image';

const booked: Availability = {
  status: 'booked',
  nextOpening: '2027-03',
  replyWithin: { en: '1-2 days', fr: '1 à 2 jours' },
};

// Every glyph half an em wide; only "T." and "Vi" kern.
const stubMetrics: FontMetrics = {
  advance: (char) => (char === '0' ? 0.6 : 0.5),
  kerning: (left, right) => ({ 'T.': -0.1, Vi: -0.05 })[left + right] ?? 0,
};
const metrics = { name: stubMetrics, headline: stubMetrics };

describe('OgImage', () => {
  it('EN: name, status, the headline in capitals with its accent words, tagline', () => {
    const { container } = render(<OgImage locale="en" metrics={metrics} />);
    expect(screen.getByText('Victor')).toBeInTheDocument();
    expect(screen.getByText('Algranti')).toBeInTheDocument();
    expect(screen.getByText('Open to work')).toHaveStyle({ color: colors.signal });
    for (const word of ['YOUR', 'PROBLEM', 'IS', 'MY']) {
      expect(screen.getByText(word)).toHaveStyle({ color: colors.fg });
    }
    for (const word of ['NEXT', 'PROJECT']) {
      expect(screen.getByText(word)).toHaveStyle({ color: colors.accent });
    }
    expect(screen.getByText('.')).toHaveStyle({ color: colors.fg });
    expect(screen.getByText('Fullstack engineer · Luxembourg')).toBeInTheDocument();
    expect(container.textContent).not.toContain('[[');
  });

  it('FR: the French status, headline and tagline', () => {
    render(<OgImage locale="fr" metrics={metrics} />);
    expect(screen.getByText('Ouvert aux missions')).toBeInTheDocument();
    for (const word of ['VOTRE', 'PROBLÈME,', 'MON'])
      expect(screen.getByText(word)).toBeInTheDocument();
    expect(screen.getByText('PROJET')).toHaveStyle({ color: colors.accent });
    expect(screen.getByText('Ingénieur fullstack · Luxembourg')).toBeInTheDocument();
  });

  it('open: a filled signal dot; booked: the accent tone with a hollow dot', () => {
    render(<OgImage locale="en" metrics={metrics} />);
    const openDot = screen.getByText('Open to work').firstElementChild;
    expect(openDot).toHaveStyle({ backgroundColor: colors.signal });

    render(<OgImage locale="en" metrics={metrics} availability={booked} />);
    const pill = screen.getByText('Currently booked');
    expect(pill).toHaveStyle({ color: colors.accent });
    expect(pill.firstElementChild).toHaveStyle({ border: `1px solid ${colors.accent}` });
    expect(pill.firstElementChild).not.toHaveStyle({ backgroundColor: colors.accent });
  });

  it('booked in French', () => {
    render(<OgImage locale="fr" metrics={metrics} availability={booked} />);
    expect(screen.getByText('Agenda complet')).toHaveStyle({ color: colors.accent });
  });

  it("narrows each run by its kerning, the pair with the next run's first letter included", () => {
    render(<OgImage locale="en" metrics={metrics} />);
    // "PROJECT" + "." kern by -0.1 em at 96px; "Victor" kerns "Vi" at 30px.
    expect(screen.getByText('PROJECT')).toHaveStyle({ marginRight: '-9.6px' });
    expect(screen.getByText('.')).toHaveStyle({ marginRight: '0px' });
    expect(screen.getByText('NEXT')).toHaveStyle({ marginRight: '0px' });
    expect(screen.getByText('Victor')).toHaveStyle({ marginRight: '-1.5px' });
  });

  it("wraps the headline at the board's 15ch, words a space apart", () => {
    render(<OgImage locale="en" metrics={metrics} />);
    const headline = screen.getByText('YOUR').parentElement?.parentElement;
    // 15 × the "0" advance (0.6 em) at 96px; a space (0.5 em) less the -0.96px letter spacing.
    expect(headline).toHaveStyle({ maxWidth: '864px', flexWrap: 'wrap', columnGap: '47.04px' });
  });
});
