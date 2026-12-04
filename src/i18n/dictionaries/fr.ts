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
    button: 'Langue : Français',
  },
  footer: {
    email: 'E-mail',
  },
  availability: {
    open: {
      title: 'Ouvert aux missions',
      status: 'Disponible',
      where: 'Lieu',
      from: 'Début',
      languages: 'Langues',
    },
    booked: {
      title: 'Agenda complet',
      status: 'Complet',
      message: 'Écrivez-moi quand même, nous verrons comment je peux vous aider.',
      nextOpening: 'Prochaine disponibilité',
      replyWithin: 'Réponse sous',
    },
  },
  projects: {
    categories: {
      'web-app': 'Application web',
      interface: 'Interface',
      'open-source': 'Open source',
    },
    screenshotPlaceholder: "[Capture d'écran]",
    stack: 'Technologies',
    live: 'Site en ligne',
    source: 'Code source',
  },
  home: {
    kicker: 'Ingénieur logiciel fullstack',
    headline: 'Votre problème est mon [[prochain projet]].',
    intro:
      'Je suis Victor, ingénieur fullstack. De la première conversation au déploiement final, je conçois et développe tout le produit, en vous tenant informé à chaque étape.',
    work: 'Voir mes projets',
    talk: 'Parlons-en',
  },
} satisfies Dictionary;
