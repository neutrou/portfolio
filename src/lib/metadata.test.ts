import { describe, expect, it } from 'vitest';
import { buildMetadata, rootMetadata } from './metadata';

describe('rootMetadata', () => {
  it('resolves URLs against the site and names every page after the site', () => {
    expect(rootMetadata.metadataBase.href).toBe('https://valgrant.dev/');
    expect(rootMetadata.title).toEqual({
      default: 'Victor Algranti',
      template: '%s · Victor Algranti',
    });
  });
});

describe('buildMetadata', () => {
  it.each([
    ['en', '', '/en', '/fr', '/en'],
    ['fr', '', '/fr', '/fr', '/en'],
    ['en', '/projects', '/en/projects', '/fr/projects', '/en/projects'],
    ['fr', '/about', '/fr/about', '/fr/about', '/en/about'],
  ] as const)(
    '%s "%s": canonical %s, alternates for every locale',
    (locale, path, canonical, fr, xDefault) => {
      const { alternates } = buildMetadata({ locale, path });
      expect(alternates).toEqual({
        canonical,
        languages: { en: xDefault, fr, 'x-default': xDefault },
      });
    },
  );

  it('sets the title and description only when given', () => {
    expect(buildMetadata({ locale: 'en', path: '' })).not.toHaveProperty('title');
    expect(buildMetadata({ locale: 'en', path: '' })).not.toHaveProperty('description');
    expect(
      buildMetadata({
        locale: 'fr',
        path: '/projects',
        title: 'Projets',
        description: 'Les projets',
      }),
    ).toMatchObject({ title: 'Projets', description: 'Les projets' });
  });
});
