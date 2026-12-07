import { describe, expect, it } from 'vitest';
import { experienceSchema } from './experience';
import { enFr, issuePaths } from './test-utils';

const entry = (overrides: Record<string, unknown> = {}) => ({
  id: 'internship',
  start: '2026-04',
  end: '2026-09',
  role: enFr('Fullstack developer intern', 'Stagiaire développeur fullstack'),
  org: enFr('Direction de la santé, Luxembourg', 'Direction de la santé, Luxembourg'),
  summary: enFr('Learned [[Angular]] and [[.NET]].', 'Appris [[Angular]] et [[.NET]].'),
  ...overrides,
});

describe('experienceSchema', () => {
  it('accepts valid entries, including an ongoing one', () => {
    const { end: _, ...ongoing } = entry({ id: 'school', start: '2024-02' });
    const sameMonth = entry({ id: 'short', start: '2025-01', end: '2025-01' });
    expect(issuePaths(experienceSchema, [entry(), ongoing, sameMonth])).toEqual([]);
  });

  it.each([
    ['an end before the start', [entry({ start: '2026-09', end: '2026-04' })], '0.end'],
    ['a month that is not YYYY-MM', [entry({ start: '2026-4' })], '0.start'],
    ['month 13', [entry({ end: '2026-13' })], '0.end'],
    ['a word instead of a month', [entry({ end: 'present' })], '0.end'],
    ['a duplicate id', [entry(), entry()], '1.id'],
    ['a missing French role', [entry({ role: { en: 'Intern' } })], '0.role.fr'],
    [
      'an unclosed highlight',
      [entry({ summary: enFr('Learned [[Angular.', 'Ok.') })],
      '0.summary.en',
    ],
    ['an empty highlight', [entry({ summary: enFr('Ok.', 'Appris [[]].') })], '0.summary.fr'],
  ])('rejects %s', (_label, input, path) => {
    expect(issuePaths(experienceSchema, input)).toContain(path);
  });
});
