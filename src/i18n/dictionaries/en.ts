/**
 * UI strings, English. This object is the source shape: every other locale
 * must match it key for key (`satisfies Dictionary`), so a missing or extra
 * key fails `tsc`. Copy is taken from /design as written.
 */
export const en = {
  skipLink: 'Skip to content',
  nav: {
    /** Accessible name of the main <nav> ("Main navigation"). */
    label: 'Main',
    home: 'Home',
    projects: 'Projects',
    about: 'About',
  },
  language: {
    /** Names the language links (desktop) and the menu (mobile). */
    label: 'Language',
    /** The mobile globe button: names the current language. */
    button: 'Language: English',
  },
  footer: {
    email: 'Email',
  },
  /** The hero chip and the contact card; the values come from config/site.ts. */
  availability: {
    open: {
      /** Chip label and card heading. */
      title: 'Open to work',
      status: 'Available',
      where: 'Where',
      from: 'From',
      languages: 'Languages',
    },
    booked: {
      /** Chip label and card heading. */
      title: 'Currently booked',
      status: 'Booked',
      message: "Reach out anyway, we'll figure out how I can help.",
      nextOpening: 'Next opening',
      replyWithin: 'Reply within',
    },
  },
  /** Projects: the list, the preview card and the mobile cards. */
  projects: {
    /** Tag on each project. */
    categories: {
      'web-app': 'Web app',
      interface: 'Interface',
      'open-source': 'Open source',
    },
    /** The filter, and the first item of the key facts line. */
    contexts: {
      production: 'In production',
      scratch: 'From scratch',
    },
    /** Shown where a project has no screenshot yet. `{number}`: "01". */
    screenshotPlaceholder: '[Screenshot {number}]',
    /** Accessible name of the technology list. */
    stack: 'Tech stack',
    /** Key facts line: team size. */
    solo: 'Solo',
    /** `{count}`: number of people. */
    team: 'Team of {count}',
  },
  /** The Projects page: title, filter and the closing call to action. */
  projectsPage: {
    kicker: 'Selected work',
    title: 'Projects',
    /** Accessible name of the filter chips. */
    filter: 'Filter projects',
    /** The chip with no filter; the others are `projects.contexts`. */
    all: 'All',
    /** Shown in place of the list when no project matches the filter. */
    empty: 'No projects here yet',
    /** Announced to screen readers when the filter changes. `{count}`: 2 or more. */
    count: '{count} projects',
    countOne: '1 project',
    ctaTitle: 'Have a project in mind?',
    cta: 'Get in touch',
  },
  /** The Home hero. `[[…]]` marks the accent words. */
  home: {
    kicker: 'Fullstack software engineer',
    headline: 'Your problem is my [[next project]].',
    intro:
      "I'm Victor, a fullstack engineer. From the first conversation to the final deployment, I design and build the whole product, and keep you in the loop along the way.",
    work: 'See my work',
    talk: "Let's talk",
  },
};

/** Same keys as `en`, any string values. */
export type Dictionary = typeof en;
