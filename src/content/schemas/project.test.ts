import { describe, expect, it } from 'vitest';
import { projectsSchema } from './project';
import { issuePaths, l } from './test-utils';

const project = (overrides: Record<string, unknown> = {}) => ({
  slug: 'dashboard',
  number: 1,
  category: 'web-app',
  title: l('Dashboard', 'Tableau de bord'),
  description: l('An internal dashboard.', 'Un tableau de bord interne.'),
  stack: ['Angular', '.NET'],
  liveUrl: 'https://example.com',
  sourceUrl: 'https://github.com/neutrou/dashboard',
  image: { src: '/_next/static/media/shot.png', width: 1600, height: 1000 },
  ...overrides,
});

describe('projectsSchema', () => {
  it('accepts valid projects, with both links, one, or none (an internal tool)', () => {
    const { sourceUrl: _, ...liveOnly } = project({ slug: 'live-only', number: 2 });
    const { liveUrl: __, ...sourceOnly } = project({ slug: 'source-only', number: 3 });
    const { liveUrl: ___, sourceUrl: ____, ...internal } = project({ slug: 'internal', number: 4 });
    expect(issuePaths(projectsSchema, [project(), liveOnly, sourceOnly, internal])).toEqual([]);
  });

  it('accepts a project without a screenshot yet', () => {
    const { image: _, ...noImage } = project();
    expect(issuePaths(projectsSchema, [noImage])).toEqual([]);
  });

  it.each([
    ['a duplicate slug', [project(), project({ number: 2 })], '1.slug'],
    ['a duplicate number', [project(), project({ slug: 'other' })], '1.number'],
    ['an unknown category', [project({ category: 'game' })], '0.category'],
    ['a bad URL', [project({ liveUrl: 'not a url' })], '0.liveUrl'],
    ['a non-http URL', [project({ sourceUrl: 'javascript:alert(1)' })], '0.sourceUrl'],
    ['a missing French title', [project({ title: { en: 'Dashboard' } })], '0.title.fr'],
    ['a blank French description', [project({ description: l('Ok.', '  ') })], '0.description.fr'],
    ['an image path instead of an import', [project({ image: '/shot.png' })], '0.image'],
    ['an empty stack', [project({ stack: [] })], '0.stack'],
    ['a repeated stack item', [project({ stack: ['React', 'React'] })], '0.stack.1'],
    ['an uppercase slug', [project({ slug: 'My-Project' })], '0.slug'],
    ['a number below 1', [project({ number: 0 })], '0.number'],
    ['an unknown key', [project({ descripton: l('a', 'b') })], '0'],
  ])('rejects %s', (_label, input, path) => {
    expect(issuePaths(projectsSchema, input)).toContain(path);
  });
});
