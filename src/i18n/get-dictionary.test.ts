import { describe, expect, it } from 'vitest';
import { locales } from './config';
import { type Dictionary, en } from './dictionaries/en';
import { fr } from './dictionaries/fr';
import { getDictionary } from './get-dictionary';

/** Every key path, e.g. `nav.home`, sorted. */
function keyPaths(value: object, prefix = ''): string[] {
  return Object.entries(value)
    .flatMap(([key, child]) =>
      typeof child === 'object' && child !== null
        ? keyPaths(child, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    )
    .sort();
}

describe('getDictionary', () => {
  it('returns the dictionary of each locale', () => {
    expect(getDictionary('en')).toBe(en);
    expect(getDictionary('fr')).toBe(fr);
  });

  it.each(locales)('%s has exactly the English keys, all non-empty strings', (locale) => {
    const dictionary = getDictionary(locale);
    expect(keyPaths(dictionary)).toEqual(keyPaths(en));
    for (const path of keyPaths(dictionary)) {
      const value = path
        .split('.')
        .reduce<unknown>((node, key) => (node as never)[key], dictionary);
      expect(typeof value === 'string' && value.trim() !== '', path).toBe(true);
    }
  });
});

// Type-level checks, enforced by `npm run typecheck` (vitest doesn't type-check).
// If the compiler stops rejecting these, the unused @ts-expect-error fails tsc.
// (`_` prefix: never read, only type-checked.)
const _missingKey = {
  skipLink: 'Aller au contenu',
  // @ts-expect-error: `about` is missing, so this isn't a Dictionary.
  nav: { label: 'Principale', home: 'Accueil', projects: 'Projets' },
  language: fr.language,
  footer: fr.footer,
} satisfies Dictionary;

const _extraKey = {
  ...fr,
  // @ts-expect-error: keys that English doesn't have are rejected.
  extra: 'Clé en trop',
} satisfies Dictionary;
