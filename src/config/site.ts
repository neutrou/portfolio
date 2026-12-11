import { type AvailabilityInput, availabilitySchema } from '@/content/schemas/availability';
import type { CvInput } from '@/content/schemas/cv';

const cv: CvInput = {};

export const site = {
  name: 'Victor Algranti',
  copyrightYear: 2026,
  email: 'victoralgranti@icloud.com',
  socials: {
    github: { label: 'GitHub', handle: '@neutrou', url: 'https://github.com/neutrou' },
    linkedin: {
      label: 'LinkedIn',
      handle: '/in/victor-algranti',
      url: 'https://www.linkedin.com/in/victor-algranti',
    },
  },
  cv,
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
