import type { z } from 'zod';
import type { processSchema } from './schemas/process';

/*
 * "How I work", in order (numbered 01, 02… by position). Titles are shown in
 * capitals by CSS. Checked by `content/index.ts` at build time.
 */
export const processSteps = [
  {
    title: { en: 'I listen to your story first.', fr: "J'écoute d'abord votre histoire." },
    body: {
      en: "Every project starts with a conversation about what you're trying to achieve, not about technology. My job is to turn what you tell me into a plan we both agree on.",
      fr: "Chaque projet commence par une conversation sur ce que vous voulez accomplir, pas sur la technique. Mon rôle est de transformer ce que vous me dites en un plan sur lequel nous sommes tous les deux d'accord.",
    },
  },
  {
    title: { en: 'You watch it take shape.', fr: 'Vous le voyez prendre forme.' },
    body: {
      en: "From rough sketches to polished designs, from first working pages to the finished product: you see every stage, and your feedback shapes it while it's still easy to change.",
      fr: "Des premières esquisses aux maquettes abouties, des premières pages fonctionnelles au produit fini : vous voyez chaque étape, et vos retours le façonnent tant qu'il est encore facile de le modifier.",
    },
  },
  {
    title: { en: 'Never left guessing.', fr: 'Jamais dans le flou.' },
    body: {
      en: "Regular updates on what's done, what's next and what's in the way. Technical choices explained simply, so you can decide with confidence.",
      fr: 'Des points réguliers sur ce qui est fait, ce qui vient ensuite et ce qui bloque. Des choix techniques expliqués simplement, pour que vous décidiez en toute confiance.',
    },
  },
] satisfies z.input<typeof processSchema>;
