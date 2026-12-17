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

const quote = (overrides: Record<string, unknown> = {}) => ({
  text: enFr('A real contribution.', 'Une vraie contribution.'),
  relation: enFr('Supervisor', 'Responsable de stage'),
  name: 'Jane Doe',
  role: enFr('Head of IT', 'Responsable informatique'),
  org: enFr('Direction de la santé', 'Direction de la santé'),
  translationNote: { en: 'Translated from French' },
  ...overrides,
});

describe('experienceSchema', () => {
  it('accepts valid entries, including an ongoing one', () => {
    const { end: _, ...ongoing } = entry({ id: 'school', start: '2024-02' });
    const sameMonth = entry({ id: 'short', start: '2025-01', end: '2025-01' });
    expect(issuePaths(experienceSchema, [entry(), ongoing, sameMonth])).toEqual([]);
  });

  it('accepts a quote, with or without a translation note', () => {
    const withNote = entry({ quote: quote() });
    const withoutNote = entry({ id: 'other', quote: quote({ translationNote: {} }) });
    expect(issuePaths(experienceSchema, [withNote, withoutNote])).toEqual([]);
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
    [
      'a quote without its French text',
      [entry({ quote: quote({ text: { en: 'A real contribution.' } }) })],
      '0.quote.text.fr',
    ],
    ['a quote with a blank name', [entry({ quote: quote({ name: ' ' }) })], '0.quote.name'],
    [
      'a translation note for an unknown locale',
      [entry({ quote: quote({ translationNote: { de: 'Aus dem Französischen' } }) })],
      '0.quote.translationNote',
    ],
  ])('rejects %s', (_label, input, path) => {
    expect(issuePaths(experienceSchema, input)).toContain(path);
  });
});
