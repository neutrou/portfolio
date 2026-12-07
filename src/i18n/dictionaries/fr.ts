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
    contexts: {
      production: 'En production',
      scratch: 'De zéro',
    },
    screenshotPlaceholder: "[Capture d'écran {number}]",
    stack: 'Technologies',
    solo: 'Solo',
    team: 'Équipe de {count}',
  },
  projectsPage: {
    kicker: 'Travaux sélectionnés',
    title: 'Projets',
    filter: 'Filtrer les projets',
    all: 'Tous',
    empty: "Aucun projet pour l'instant",
    count: '{count} projets',
    countOne: '1 projet',
    ctaTitle: 'Un projet en tête ?',
    cta: 'Me contacter',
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
