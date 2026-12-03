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
};

/** Same keys as `en`, any string values. */
export type Dictionary = typeof en;
