import type { z } from 'zod';
import type { projectsSchema } from './schemas/project';

/*
 * The Projects page, production projects first, then by `number`. Add a project by adding an entry
 * (the screenshot goes in ./images/projects/<slug>.png, imported here).
 * Checked by `content/index.ts` at build time.
 */
export const projects = [
  {
    slug: 'digital-transformatioun',
    number: 1,
    category: 'web-app',
    context: 'production',
    year: 2026,
    team: 1,
    title: { en: 'Digital Transformatioun', fr: 'Digital Transformatioun' },
    description: {
      en: 'just one short sentence. maybe a second one. i need it to wrap.',
      // en: "The Direction de la santé's internal portal: one entry point for all staff, built solo.",
      fr: "Portail interne de la Direction de la santé : un point d'entrée unique, conçu seul.",
    },
    stack: ['Angular', '.NET', 'Entity Framework Core', 'PostgreSQL', 'Docker'],
    // Screenshot to come.
  },
  {
    slug: 'portfolio',
    number: 2,
    category: 'open-source',
    context: 'production',
    year: 2027,
    team: 1,
    title: { en: 'Portfolio', fr: 'Portfolio' },
    description: {
      en: 'This site, built end to end: bilingual, static Next.js, tested on every change.',
      fr: 'Ce site, de bout en bout : Next.js bilingue et statique, testé à chaque modification.',
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Zod', 'Playwright'],
    // Screenshot to come, captured from the finished site.
  },
] satisfies z.input<typeof projectsSchema>;
