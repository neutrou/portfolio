import type { z } from 'zod';
import type { projectsSchema } from './schemas/project';

/*
 * The Projects page, sorted by `number`. Add a project by adding an entry
 * (the screenshot goes in ./images/projects/<slug>.png, imported here).
 * Checked by `content/index.ts` at build time.
 */
export const projects = [
  {
    slug: 'digital-transformatioun',
    number: 1,
    category: 'web-app',
    title: { en: 'Digital Transformatioun', fr: 'Digital Transformatioun' },
    description: {
      en: 'An internal portal for the Direction de la santé: one entry point where employees find their applications, news, alerts and guides, and where each team manages its own content. I designed and built it on my own, from the first need to deployment.',
      fr: "Un portail interne pour la Direction de la santé : un point d'entrée unique où les agents trouvent leurs applications, actualités, alertes et guides, et où chaque équipe gère ses propres contenus. Je l'ai conçu et développé seul, du premier besoin jusqu'au déploiement.",
    },
    stack: ['Angular', '.NET', 'Entity Framework Core', 'PostgreSQL', 'Docker'],
    // Internal tool: no public site or source, so the card has no link row.
    // Screenshot to come.
  },
  {
    slug: 'portfolio',
    number: 2,
    category: 'open-source',
    title: { en: 'Portfolio', fr: 'Portfolio' },
    description: {
      en: 'This site, built end to end: a bilingual, statically generated Next.js site with typed content, a tested design system, and CI that checks accessibility and visuals on every change.',
      fr: "Ce site, conçu de bout en bout : un site Next.js bilingue et statique, avec un contenu typé, un design system testé et une CI qui vérifie l'accessibilité et le rendu à chaque modification.",
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Zod', 'Playwright'],
    liveUrl: 'https://valgrant.dev',
    sourceUrl: 'https://github.com/neutrou/portfolio',
    // Screenshot to come, captured from the finished site.
  },
] satisfies z.input<typeof projectsSchema>;
