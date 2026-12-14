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
      const { alternates } = buildMetadata({ locale, path, description: 'Description' });
      expect(alternates).toEqual({
        canonical,
        languages: { en: xDefault, fr, 'x-default': xDefault },
      });
    },
  );

  it('sets the title only when given, the description always', () => {
    const home = buildMetadata({ locale: 'en', path: '', description: 'Home' });
    expect(home).not.toHaveProperty('title');
    expect(home.description).toBe('Home');
    expect(
      buildMetadata({
        locale: 'fr',
        path: '/projects',
        title: 'Projets',
        description: 'Les projets',
      }),
    ).toMatchObject({ title: 'Projets', description: 'Les projets' });
  });

  it.each([
    ['en', '/about', 'en_US', ['fr_FR']],
    ['fr', '/about', 'fr_FR', ['en_US']],
  ] as const)(
    '%s: Open Graph in %s, the other locale as alternate',
    (locale, path, ogLocale, alternate) => {
      const { openGraph } = buildMetadata({ locale, path, description: 'Description' });
      expect(openGraph).toEqual({
        type: 'website',
        siteName: 'Victor Algranti',
        url: `/${locale}${path}`,
        locale: ogLocale,
        alternateLocale: alternate,
      });
    },
  );

  it('asks for the large-image Twitter card', () => {
    const { twitter } = buildMetadata({ locale: 'en', path: '', description: 'Home' });
    expect(twitter).toEqual({ card: 'summary_large_image' });
  });
});
