import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from './sitemap';

const SITE = 'https://valgrant.dev';

describe('sitemap', () => {
  it('lists every page under src/app/[locale] in both locales, without the 404 page and the kit', () => {
    const pages = readdirSync(join(import.meta.dirname, '[locale]'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('(') && entry.name !== '404')
      .map((entry) => `/${entry.name}`);
    const expected = ['', ...pages].flatMap((path) => [`${SITE}/en${path}`, `${SITE}/fr${path}`]);
    const urls = sitemap().map((entry) => entry.url);
    expect(urls.toSorted()).toEqual(expected.toSorted());
  });

  it('gives each URL its translations', () => {
    const about = sitemap().filter((entry) => entry.url.endsWith('/about'));
    const languages = {
      en: `${SITE}/en/about`,
      fr: `${SITE}/fr/about`,
      'x-default': `${SITE}/en/about`,
    };
    expect(about.map((entry) => entry.alternates)).toEqual([{ languages }, { languages }]);
  });
});
