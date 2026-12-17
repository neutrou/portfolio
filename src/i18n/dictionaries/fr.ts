import type { Dictionary } from './en';

export const fr = {
  skipLink: 'Aller au contenu',
  metaDescriptions: {
    home: 'Victor Algranti, ingénieur logiciel fullstack au Luxembourg. De la première conversation au déploiement final, je conçois et développe tout le produit.',
    projects:
      "Travaux sélectionnés de Victor Algranti, ingénieur fullstack : ce que fait chaque projet, son contexte, l'équipe derrière et la stack technique.",
    about:
      "Ingénieur fullstack formé à 42, avec du code en production à l'administration de la santé publique du Luxembourg. Ma méthode, mes outils, et comment me joindre.",
  },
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
      system: 'Système',
      ai: 'IA',
    },
    contexts: {
      production: 'En production',
      scratch: 'De zéro',
    },
    screenshotPlaceholder: "[aucune capture d'écran]",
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
  about: {
    whoLabel: 'Qui je suis',
    whoTitle: 'Du premier croquis au dernier déploiement.',
    introSchool:
      "Je suis ingénieur fullstack, formé à [[42]], une école sans professeurs ni cours magistraux, où l'on apprend en construisant de [[vrais projets]]. C'est toujours ma façon de travailler : concret, curieux, et toujours prêt à apprendre ce dont le projet a besoin.",
    introTeamwork:
      "J'ai surtout travaillé en [[équipe]], des projets de groupe à 42 au [[code en production]] pendant mon stage à l'[[administration de la santé publique]] du Luxembourg.",
    introExplaining:
      "J'aime expliquer les choix techniques avec des mots simples, et [[aider]] les personnes autour de moi à progresser pendant que nous construisons.",
    introOffTheClock:
      'En dehors du travail, vous me trouverez sûrement en train de [[grimper]], de tester un nouveau [[café]], ou partout où passe de la [[bonne musique]].',
    talk: 'Parlons-en',
    downloadCv: 'Télécharger mon CV',
    howLabel: 'Ma façon de travailler',
    howTitle: 'Une étape à la fois.',
    toolkitLabel: 'Outils',
    toolkitTitle: 'Avec quoi je construis.',
    mostUsedHover: 'Les plus utilisés · survolez pour les détails',
    mostUsedTap: 'Les plus utilisés · touchez pour les détails',
    experienceLabel: 'Expérience',
    experienceTitle: "Là où j'ai construit jusqu'ici.",
    present: 'présent',
    contactLabel: 'Parlons-en',
    contactTitle: 'Dites-moi ce dont vous avez [[besoin]].',
    contactIntro:
      'Un projet freelance, ou juste une idée dont vous voulez discuter. Écrivez-moi, je réponds en général sous un jour ou deux.',
    fastestWay: 'Le moyen le plus rapide de me joindre',
    copyEmail: {
      copy: "Copier l'adresse",
      copied: 'Copiée',
      selectToCopy: 'Copiez à la main',
      pressAndHoldToCopy: 'Appui long pour copier',
    },
    writeEmail: 'Écrire un e-mail',
    elsewhere: 'Ailleurs',
    coffee: 'Prendre un café',
    coffeeWhere: 'En personne · Luxembourg',
    coffeeSubject: 'Un café ?',
  },
  home: {
    kicker: 'Ingénieur logiciel fullstack',
    headline: 'Votre problème, mon [[projet]].',
    intro:
      'Je suis Victor, ingénieur fullstack. De la première conversation au déploiement final, je conçois et développe tout le produit, en vous tenant informé à chaque étape.',
    work: 'Voir mes projets',
    talk: 'Parlons-en',
  },
  ogImage: {
    tagline: 'Ingénieur fullstack · Luxembourg',
  },
  notFound: {
    pageTitle: '404 · Fin de la ligne',
    kicker: 'Erreur · 404 · Terminus',
    line1: 'Ça y est.',
    line2: "C'est la fin de la ligne [[pour moi]].",
    line3: 'Mais [[pas pour vous]].',
    stopsAriaLabel: 'Choisissez un arrêt',
    youAreHere: 'Vous êtes ici',
    keepRunning: 'Reprendre la route',
    keepRunningHint: "Retour à l'accueil",
  },
} satisfies Dictionary;
