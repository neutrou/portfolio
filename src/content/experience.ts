import type { z } from 'zod';
import type { experienceSchema } from './schemas/experience';

/* In display order. `[[…]]` marks highlighted words; an entry without `end` is ongoing. */
export const experience = [
  {
    id: 'direction-de-la-sante',
    start: '2026-04',
    end: '2026-09',
    role: { en: 'Fullstack developer intern', fr: 'Stagiaire développeur fullstack' },
    org: { en: 'Direction de la santé, Luxembourg', fr: 'Direction de la santé, Luxembourg' },
    summary: {
      en: "Learned [[Angular]] and [[.NET]] on the job, then built an internal dashboard on my own, from the first need to the final release. It became the team's foundation for every new need that comes up.",
      fr: "J'ai appris [[Angular]] et [[.NET]] sur le terrain, puis construit seul un tableau de bord interne, du premier besoin jusqu'à la mise en production. Il est devenu la base de l'équipe pour chaque nouveau besoin.",
    },
    quote: {
      text: {
        en: 'Victor made a real contribution to the team, while showing very good technical skills, good autonomy and a real ability to work in a professional environment, with all its constraints.',
        fr: 'Victor a apporté une réelle contribution à l’équipe, tout en montrant de très bonnes capacités techniques, une bonne autonomie et une réelle aptitude à travailler dans un environnement professionnel avec ses contraintes.',
      },
      relation: { en: 'Supervisor', fr: 'Responsable de stage' },
      name: 'Damien Heckler',
      role: { en: 'Fullstack Developer .Net/Angular', fr: 'Développeur Fullstack .Net/Angular' },
      org: { en: 'Direction de la santé', fr: 'Direction de la santé' },
      translationNote: { en: 'Translated from French' },
    },
  },
  {
    id: '42-luxembourg',
    start: '2024-02',
    role: { en: 'Software engineering student', fr: 'Étudiant en ingénierie logicielle' },
    org: { en: '42 Luxembourg', fr: '42 Luxembourg' },
    summary: {
      en: 'Peer-to-peer, project-based training with no teachers or lectures. Everything from [[web apps]] to [[low-level]] work, like rewriting malloc and building a full HTTP server.',
      fr: 'Une formation entre pairs, par projets, sans professeurs ni cours magistraux. Des [[applications web]] au [[bas niveau]], comme réécrire malloc ou construire un serveur HTTP complet.',
    },
  },
  {
    id: '42-student-association',
    start: '2024-07',
    end: '2026-07',
    role: { en: 'Event manager', fr: 'Responsable événementiel' },
    org: {
      en: '42 Luxembourg Student Association',
      fr: 'Association des étudiants de 42 Luxembourg',
    },
    summary: {
      en: 'Ran the logistics for [[20+]] events, including afterworks for over [[150]] people.',
      fr: 'Gestion de la logistique de [[20+]] événements, dont des afterworks pour plus de [[150]] personnes.',
    },
  },
] satisfies z.input<typeof experienceSchema>;
