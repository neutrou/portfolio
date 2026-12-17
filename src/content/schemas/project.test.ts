import { describe, expect, it } from 'vitest';
import { projectsSchema } from './project';
import { enFr, issuePaths } from './test-utils';

const project = (overrides: Record<string, unknown> = {}) => ({
  slug: 'dashboard',
  number: 1,
  category: 'web-app',
  context: 'production',
  year: 2026,
  teamSize: 1,
  title: enFr('Dashboard', 'Tableau de bord'),
  description: enFr('An internal dashboard.', 'Un tableau de bord interne.'),
  stack: ['Angular', '.NET'],
  image: { src: '/_next/static/media/shot.png', width: 1600, height: 1000 },
  ...overrides,
});

describe('projectsSchema', () => {
  it('accepts valid projects, solo or in a team, in production or from scratch', () => {
    const team = project({ slug: 'team', number: 2, context: 'scratch', teamSize: 3 });
    expect(issuePaths(projectsSchema, [project(), team])).toEqual([]);
  });

  it('accepts a project without a screenshot yet', () => {
    const { image: _, ...noImage } = project();
    expect(issuePaths(projectsSchema, [noImage])).toEqual([]);
  });

  it.each([
    ['a duplicate slug', [project(), project({ number: 2 })], '1.slug'],
    ['a duplicate number', [project(), project({ slug: 'other' })], '1.number'],
    ['an unknown category', [project({ category: 'game' })], '0.category'],
    ['an unknown context', [project({ context: 'school' })], '0.context'],
    ['a missing context', [project({ context: undefined })], '0.context'],
    ['a year that is not a number', [project({ year: '2026' })], '0.year'],
    ['a two-digit year', [project({ year: 26 })], '0.year'],
    ['a team of 0', [project({ teamSize: 0 })], '0.teamSize'],
    ['links (projects have none)', [project({ liveUrl: 'https://example.com' })], '0'],
    ['a missing French title', [project({ title: { en: 'Dashboard' } })], '0.title.fr'],
    [
      'a blank French description',
      [project({ description: enFr('Ok.', '  ') })],
      '0.description.fr',
    ],
    ['an image path instead of an import', [project({ image: '/shot.png' })], '0.image'],
    ['an empty stack', [project({ stack: [] })], '0.stack'],
    ['a repeated stack item', [project({ stack: ['React', 'React'] })], '0.stack.1'],
    ['an uppercase slug', [project({ slug: 'My-Project' })], '0.slug'],
    ['a number below 1', [project({ number: 0 })], '0.number'],
    ['an unknown key', [project({ descripton: enFr('a', 'b') })], '0'],
  ])('rejects %s', (_label, input, path) => {
    expect(issuePaths(projectsSchema, input)).toContain(path);
  });
});
