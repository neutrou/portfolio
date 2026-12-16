import { describe, expect, it } from 'vitest';
import { buildMetadata, rootMetadata } from './metadata';

const SITE = 'https://valgrant.dev';

describe('rootMetadata', () => {
  it('resolves URLs against the site and names every page after the site', () => {
    expect(rootMetadata.metadataBase.href).toBe('https://valgrant.dev/');
    expect(rootMetadata.title).toEqual({
      default: 'Victor Algranti',
      template: '%s · Victor Algranti',
    });
  });
});

const nothingInherited = { openGraph: null, twitter: null };

describe('buildMetadata', () => {
  it.each([
    ['en', '', '/en', '/fr', '/en'],
    ['fr', '', '/fr', '/fr', '/en'],
    ['en', '/projects', '/en/projects', '/fr/projects', '/en/projects'],
    ['fr', '/about', '/fr/about', '/fr/about', '/en/about'],
  ] as const)(
    '%s "%s": canonical %s, alternates for every locale',
    (locale, path, canonical, fr, xDefault) => {
      const { alternates } = buildMetadata({
        locale,
        path,
        description: 'Description',
        inherited: nothingInherited,
      });
      expect(alternates).toEqual({
        canonical: `${SITE}${canonical}`,
        languages: {
          en: `${SITE}${xDefault}`,
          fr: `${SITE}${fr}`,
          'x-default': `${SITE}${xDefault}`,
        },
      });
    },
  );

  it('sets the title only when given, the description always', () => {
    const home = buildMetadata({
      locale: 'en',
      path: '',
      description: 'Home',
      inherited: nothingInherited,
    });
    expect(home).not.toHaveProperty('title');
    expect(home.description).toBe('Home');
    expect(
      buildMetadata({
        locale: 'fr',
        path: '/projects',
        title: 'Projets',
        description: 'Les projets',
        inherited: nothingInherited,
      }),
    ).toMatchObject({ title: 'Projets', description: 'Les projets' });
  });

  it.each([
    ['en', '/about', 'en_US', ['fr_FR']],
    ['fr', '/about', 'fr_FR', ['en_US']],
  ] as const)(
    '%s: Open Graph in %s, the other locale as alternate',
    (locale, path, ogLocale, alternate) => {
      const { openGraph } = buildMetadata({
        locale,
        path,
        description: 'Description',
        inherited: nothingInherited,
      });
      expect(openGraph).toEqual({
        type: 'website',
        siteName: 'Victor Algranti',
        url: `${SITE}/${locale}${path}`,
        locale: ogLocale,
        alternateLocale: alternate,
      });
    },
  );

  it('asks for the large-image Twitter card', () => {
    const { twitter } = buildMetadata({
      locale: 'en',
      path: '',
      description: 'Home',
      inherited: nothingInherited,
    });
    expect(twitter).toEqual({ card: 'summary_large_image' });
  });

  it("carries the parents' share image over to Open Graph and Twitter", () => {
    const image = { url: 'https://valgrant.dev/en/opengraph-image?abc', width: 1200, height: 630 };
    const title = { absolute: 'Victor Algranti', template: null };
    const { openGraph, twitter } = buildMetadata({
      locale: 'en',
      path: '/about',
      description: 'About',
      inherited: {
        openGraph: { type: 'website', title, url: null, images: [image] },
        twitter: {
          card: 'summary_large_image',
          title,
          site: null,
          siteId: null,
          creator: null,
          creatorId: null,
          description: null,
          images: [image],
        },
      },
    });
    expect(openGraph).toMatchObject({ url: `${SITE}/en/about`, images: [image] });
    expect(twitter).toEqual({ card: 'summary_large_image', images: [image] });
  });
});
