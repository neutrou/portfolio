import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Availability } from '@/content/schemas/availability';
import { AvailabilityCard } from './availability-card';

const open: Availability = {
  status: 'open',
  role: { en: 'Freelance work', fr: 'Missions freelance' },
  where: { en: 'Remote', fr: 'À distance' },
  from: { en: 'Now', fr: 'Dès maintenant' },
  languages: { en: 'FR · EN', fr: 'FR · EN' },
};
const booked: Availability = {
  status: 'booked',
  nextOpening: '2027-03',
  replyWithin: { en: '1-2 days', fr: '1 à 2 jours' },
};

function definitions(container: HTMLElement) {
  return [...container.querySelectorAll('dl > div')].map((row) => [
    row.querySelector('dt')?.textContent,
    row.querySelector('dd')?.textContent,
  ]);
}

describe('AvailabilityCard', () => {
  it('open: heading, role and Where / From / Languages', () => {
    const { container } = render(<AvailabilityCard locale="en" availability={open} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Open to work' })).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('Freelance work')).toBeInTheDocument();
    expect(definitions(container)).toEqual([
      ['Where', 'Remote'],
      ['From', 'Now'],
      ['Languages', 'FR · EN'],
    ]);
  });

  it('open, in French: the French labels and values', () => {
    const { container } = render(<AvailabilityCard locale="fr" availability={open} />);
    expect(screen.getByRole('heading', { name: 'Ouvert aux missions' })).toBeInTheDocument();
    expect(screen.getByText('Missions freelance')).toBeInTheDocument();
    expect(definitions(container)).toEqual([
      ['Lieu', 'À distance'],
      ['Début', 'Dès maintenant'],
      ['Langues', 'FR · EN'],
    ]);
  });

  it('booked: heading, message, and the next opening as a localized month', () => {
    const { container } = render(<AvailabilityCard locale="en" availability={booked} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Currently booked' })).toBeInTheDocument();
    expect(screen.getByText('Booked')).toBeInTheDocument();
    expect(
      screen.getByText("Reach out anyway, we'll figure out how I can help."),
    ).toBeInTheDocument();
    expect(definitions(container)).toEqual([
      ['Next opening', 'March 2027'],
      ['Reply within', '1-2 days'],
    ]);
  });

  it('booked, in French', () => {
    const { container } = render(<AvailabilityCard locale="fr" availability={booked} />);
    expect(screen.getByRole('heading', { name: 'Agenda complet' })).toBeInTheDocument();
    expect(definitions(container)).toEqual([
      ['Prochaine disponibilité', 'mars 2027'],
      ['Réponse sous', '1 à 2 jours'],
    ]);
  });

  it.each([
    ['2026-12', 'en', 'December 2026'],
    ['2026-01', 'fr', 'janvier 2026'],
  ] as const)('the next opening %s in %s is "%s"', (nextOpening, locale, month) => {
    const { container } = render(
      <AvailabilityCard locale={locale} availability={{ ...booked, nextOpening }} />,
    );
    expect(definitions(container)[0]?.[1]).toBe(month);
  });

  it.each([
    ['open', open, 'animate-pulse-ring'],
    ['booked', booked, 'border-accent'],
  ] as const)('%s: the status dot is decorative', (_status, availability, dotClass) => {
    const { container } = render(<AvailabilityCard locale="en" availability={availability} />);
    const status = within(container).getByText(
      availability.status === 'open' ? 'Available' : 'Booked',
    );
    expect(status.querySelector('[aria-hidden="true"]')).toHaveClass(dotClass);
  });

  it('follows the site switch by default', () => {
    render(<AvailabilityCard locale="en" />);
    expect(screen.getByRole('heading', { name: 'Open to work' })).toBeInTheDocument();
  });
});
