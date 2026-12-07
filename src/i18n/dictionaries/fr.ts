import type { Dictionary } from './en';

export const fr = {
  skipLink: 'Aller au contenu',
  nav: {
    ariaLabel: 'Principale',
    home: 'Accueil',
    projects: 'Projets',
    about: 'À propos',
  },
  language: {
    ariaLabel: 'Langue',
    globeButtonAriaLabel: 'Langue : Français',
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
    stackAriaLabel: 'Technologies',
    solo: 'Solo',
    team: 'Équipe de {count}',
  },
  projectsPage: {
    kicker: 'Travaux sélectionnés',
    title: 'Projets',
    filterAriaLabel: 'Filtrer les projets',
    filterAll: 'Tous',
    noMatch: "Aucun projet pour l'instant",
    shownCount: '{count} projets',
    shownCountOne: '1 projet',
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
