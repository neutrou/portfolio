/* The source shape: every other locale must match it key for key (`satisfies Dictionary`). */
export const en = {
  skipLink: 'Skip to content',
  metaDescriptions: {
    home: 'Victor Algranti, fullstack software engineer in Luxembourg. From the first conversation to the final deployment, I design and build the whole product.',
    projects:
      'Selected work by Victor Algranti, fullstack engineer: what each project does, the context it was built in, the team behind it and the tech stack.',
    about:
      "Fullstack engineer trained at 42, with production code in Luxembourg's public health administration. How I work, what I build with, and how to reach me.",
  },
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
      system: 'System',
      ai: 'AI',
    },
    contexts: {
      production: 'In production',
      scratch: 'From scratch',
    },
    screenshotPlaceholder: '[no screenshot]',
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
  about: {
    whoLabel: 'Who I am',
    whoTitle: 'From the first sketch to the last deploy.',
    introSchool:
      "I'm a fullstack engineer trained at [[42]], a school with no teachers and no lectures, where you learn by building [[real projects]]. That's still how I work: hands-on, curious, and always learning whatever the project needs next.",
    introTeamwork:
      "Most of my work has been built in [[teams]], from group projects at 42 to [[production code]] during my internship in Luxembourg's [[public health administration]].",
    introExplaining:
      'I like explaining technical choices in plain words, and [[helping]] the people around me grow while we build.',
    introOffTheClock:
      "Off the clock, you'll probably find me [[climbing]], trying a new [[coffee]] spot, or anywhere with [[good music]] playing.",
    talk: "Let's talk",
    downloadCv: 'Download CV',
    howLabel: 'How I work',
    howTitle: 'One step at a time.',
    toolkitLabel: 'Toolkit',
    toolkitTitle: 'What I build with.',
    mostUsedHover: 'Most used · hover for details',
    mostUsedTap: 'Most used · tap for details',
    experienceLabel: 'Experience',
    experienceTitle: "Where I've built so far.",
    present: 'present',
    contactLabel: "Let's talk",
    contactTitle: 'Tell me what you [[need]].',
    contactIntro:
      'Freelance projects or just an idea you want to talk through. Send a message, I usually reply within a day or two.',
    fastestWay: 'The fastest way to reach me',
    copyEmail: {
      copy: 'Copy address',
      copied: 'Copied',
      selectToCopy: 'Select to copy',
      pressAndHoldToCopy: 'Press and hold to copy',
    },
    writeEmail: 'Write an email',
    elsewhere: 'Elsewhere',
    coffee: 'Grab a coffee',
    coffeeWhere: 'In person · Luxembourg',
    coffeeSubject: 'Coffee?',
  },
  home: {
    kicker: 'Fullstack software engineer',
    headline: 'Your problem is my [[next project]].',
    intro:
      "I'm Victor, a fullstack engineer. From the first conversation to the final deployment, I design and build the whole product, and keep you in the loop along the way.",
    work: 'See my work',
    talk: "Let's talk",
  },
  ogImage: {
    tagline: 'Fullstack engineer · Luxembourg',
  },
  notFound: {
    pageTitle: '404 · End of the line',
    kicker: 'Error · 404 · Last stop',
    line1: 'This is it.',
    line2: "It's the end of the line [[for me]].",
    line3: 'But [[not for you]].',
    stopsAriaLabel: 'Pick a stop',
    youAreHere: 'You are here',
    keepRunning: "Keep runnin'",
    keepRunningHint: 'Back to the home page',
  },
};

export type Dictionary = typeof en;
