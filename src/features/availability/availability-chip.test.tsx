import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Availability } from '@/content/schemas/availability';
import { AvailabilityChip } from './availability-chip';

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

describe('AvailabilityChip', () => {
  it.each([
    ['open', 'en', open, 'Open to work', '/en/about#contact'],
    ['open', 'fr', open, 'Ouvert aux missions', '/fr/about#contact'],
    ['booked', 'en', booked, 'Currently booked', '/en/about#contact'],
    ['booked', 'fr', booked, 'Agenda complet', '/fr/about#contact'],
  ] as const)(
    '%s (%s): links to the contact section',
    (_status, locale, availability, name, href) => {
      render(<AvailabilityChip locale={locale} availability={availability} />);
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    },
  );

  it('open: signal, with a pulsing dot hidden from assistive tech', () => {
    render(<AvailabilityChip locale="en" availability={open} />);
    const link = screen.getByRole('link');
    expect(link).toHaveClass('text-signal');
    const dot = link.querySelector('[aria-hidden="true"]');
    expect(dot).toHaveClass('animate-pulse-ring');
  });

  it('booked: accent, with a still ring dot and an accent focus ring', () => {
    render(<AvailabilityChip locale="en" availability={booked} />);
    const link = screen.getByRole('link');
    expect(link).toHaveClass('text-accent', 'focus-visible:outline-accent');
    const dot = link.querySelector('[aria-hidden="true"]');
    expect(dot).toHaveClass('border-accent');
    expect(dot).not.toHaveClass('animate-pulse-ring');
  });

  it('follows the site switch by default', () => {
    render(<AvailabilityChip locale="en" />);
    expect(screen.getByRole('link', { name: 'Open to work' })).toBeInTheDocument();
  });
});
