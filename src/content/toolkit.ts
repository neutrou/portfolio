import type { z } from 'zod';
import type { toolkitSchema } from './schemas/toolkit';

/*
 * The About toolkit, one group per column. A `highlight` marks a "most used"
 * item: its accessible name must start with the visible name.
 * Checked by `content/index.ts` at build time.
 */
export const toolkit = [
  {
    id: 'languages',
    title: { en: 'Languages', fr: 'Langages' },
    items: [
      {
        name: 'TypeScript',
        highlight: {
          label: { en: 'TypeScript, my daily driver', fr: 'TypeScript, mon outil du quotidien' },
          tip: {
            en: 'My daily driver. Typed end to end, from the interface to the API.',
            fr: "Mon outil du quotidien. Typé de bout en bout, de l'interface à l'API.",
          },
        },
      },
      {
        name: 'C#',
        highlight: {
          label: { en: 'C#, a core language', fr: 'C#, un langage central' },
          tip: {
            en: 'Strongly typed, structured backends I know inside out.',
            fr: 'Des backends structurés et fortement typés, que je connais sur le bout des doigts.',
          },
        },
      },
      { name: 'Python' },
      { name: 'C/C++' },
    ],
  },
  {
    id: 'frontend',
    title: { en: 'Frontend', fr: 'Frontend' },
    items: [
      {
        name: 'Angular',
        highlight: {
          label: {
            en: 'Angular, my main frontend framework',
            fr: 'Angular, mon framework frontend principal',
          },
          tip: {
            en: 'Large, structured frontends: modules, services, RxJS and forms that scale.',
            fr: 'Des frontends vastes et structurés : modules, services, RxJS et formulaires qui tiennent la charge.',
          },
        },
      },
      { name: 'React' },
      { name: 'Next.js' },
      { name: 'Tailwind' },
    ],
  },
  {
    id: 'backend',
    title: { en: 'Backend', fr: 'Backend' },
    items: [
      {
        name: '.NET',
        highlight: {
          label: { en: '.NET, my go-to backend', fr: '.NET, mon backend de prédilection' },
          tip: {
            en: 'My go-to backend. Clean APIs, auth and data access, built to hold up in production.',
            fr: "Mon backend de prédilection. Des API propres, l'authentification et l'accès aux données, pensés pour tenir en production.",
          },
        },
      },
      { name: 'Node.js' },
      { name: 'FastAPI' },
      { name: 'Django' },
    ],
  },
  {
    id: 'infra',
    title: { en: 'Infra', fr: 'Infra' },
    items: [
      {
        name: 'Docker',
        highlight: {
          label: { en: 'Docker, used on every project', fr: 'Docker, sur chaque projet' },
          tip: {
            en: 'Everything I ship runs in containers, from local dev to deploy.',
            fr: 'Tout ce que je livre tourne dans des conteneurs, du développement local au déploiement.',
          },
        },
      },
      {
        name: 'PostgreSQL',
        highlight: {
          label: {
            en: 'PostgreSQL, my default database',
            fr: 'PostgreSQL, ma base de données par défaut',
          },
          tip: {
            en: 'My default database. Schemas, queries and migrations I can reason about.',
            fr: 'Ma base de données par défaut. Des schémas, des requêtes et des migrations que je maîtrise.',
          },
        },
      },
      { name: 'Git providers CI/CD' },
      { name: 'Vercel' },
    ],
  },
] satisfies z.input<typeof toolkitSchema>;
