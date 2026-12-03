import type { Dictionary } from './en';

export const fr = {
  skipLink: 'Aller au contenu',
  nav: {
    label: 'Principale',
    home: 'Accueil',
    projects: 'Projets',
    about: 'À propos',
  },
  language: {
    label: 'Langue',
    // Non-breaking space before the colon (French typography).
    button: 'Langue\u00a0: Français',
  },
  footer: {
    email: 'E-mail',
  },
} satisfies Dictionary;
