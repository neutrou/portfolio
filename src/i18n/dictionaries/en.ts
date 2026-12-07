/* The source shape: every other locale must match it key for key (`satisfies Dictionary`). */
export const en = {
  skipLink: 'Skip to content',
  nav: {
    ariaLabel: 'Main',
    home: 'Home',
    projects: 'Projects',
    about: 'About',
  },
  language: {
    ariaLabel: 'Language',
    globeButtonAriaLabel: 'Language: English',
  },
  footer: {
    email: 'Email',
  },
  availability: {
    open: {
      title: 'Open to work',
      status: 'Available',
      where: 'Where',
      from: 'From',
      languages: 'Languages',
    },
    booked: {
      title: 'Currently booked',
      status: 'Booked',
      message: "Reach out anyway, we'll figure out how I can help.",
      nextOpening: 'Next opening',
      replyWithin: 'Reply within',
    },
  },
  projects: {
    categories: {
      'web-app': 'Web app',
      interface: 'Interface',
      'open-source': 'Open source',
    },
    contexts: {
      production: 'In production',
      scratch: 'From scratch',
    },
    screenshotPlaceholder: '[Screenshot {number}]',
    stackAriaLabel: 'Tech stack',
    solo: 'Solo',
    team: 'Team of {count}',
  },
  projectsPage: {
    kicker: 'Selected work',
    title: 'Projects',
    filterAriaLabel: 'Filter projects',
    filterAll: 'All',
    noMatch: 'No projects here yet',
    shownCount: '{count} projects',
    shownCountOne: '1 project',
    ctaTitle: 'Have a project in mind?',
    cta: 'Get in touch',
  },
  /** `[[…]]` marks the accent words. */
  home: {
    kicker: 'Fullstack software engineer',
    headline: 'Your problem is my [[next project]].',
    intro:
      "I'm Victor, a fullstack engineer. From the first conversation to the final deployment, I design and build the whole product, and keep you in the loop along the way.",
    work: 'See my work',
    talk: "Let's talk",
  },
};

export type Dictionary = typeof en;
