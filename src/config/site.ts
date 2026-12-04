import { type AvailabilityInput, availabilitySchema } from '@/content/schemas/availability';

/*
 * Site identity: the one place for the name, email, social links and
 * availability.
 */
export const site = {
  name: 'Victor Algranti',
  email: 'victoralgranti@icloud.com',
  socials: {
    github: { label: 'GitHub', url: 'https://github.com/neutrou' },
    linkedin: { label: 'LinkedIn', url: 'https://www.linkedin.com/in/victor-algranti' },
  },
  /**
   * The availability switch: the hero chip, the contact card and the share
   * image all follow it on the next deploy. Checked at load, so a bad value
   * fails the build. When booked:
   *   { status: 'booked', nextOpening: '2027-03', replyWithin: { en: '1–2 days', fr: '1 à 2 jours' } }
   */
  availability: availabilitySchema.parse({
    status: 'open',
    role: {
      en: 'Freelance fullstack work: web apps, dashboards, internal tools',
      fr: 'Missions freelance fullstack : applications web, tableaux de bord, outils internes',
    },
    where: { en: 'Remote', fr: 'À distance' },
    from: { en: 'Now', fr: 'Dès maintenant' },
    languages: { en: 'FR · EN', fr: 'FR · EN' },
  } satisfies AvailabilityInput),
} as const;
