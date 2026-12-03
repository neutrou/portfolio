import { describe, expect, it } from 'vitest';
import { localizedPath } from './localized-path';

describe('localizedPath', () => {
  it.each([
    ['/en', 'fr', '/fr'],
    ['/en/', 'fr', '/fr'],
    ['/fr', 'en', '/en'],
    ['/en/about', 'fr', '/fr/about'],
    ['/fr/projects', 'en', '/en/projects'],
    ['/en/a/b', 'fr', '/fr/a/b'],
    ['/en/about', 'en', '/en/about'],
    ['/', 'fr', '/fr'],
    ['/about', 'fr', '/fr/about'],
    ['/english', 'fr', '/fr/english'],
  ] as const)('%s → %s: %s', (pathname, locale, expected) => {
    expect(localizedPath(pathname, locale)).toBe(expected);
  });
});
