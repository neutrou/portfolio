import 'server-only';
import type { Locale } from './config';
import { type Dictionary, en } from './dictionaries/en';
import { fr } from './dictionaries/fr';

/** Fails `tsc` if a locale has no dictionary. */
const dictionaries: Record<Locale, Dictionary> = { en, fr };

/**
 * UI strings for a locale. Server-only: client islands receive the few strings
 * they need as props, so dictionaries never ship in client bundles.
 */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
