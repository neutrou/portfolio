import { describe, expect, it } from 'vitest';
import { issuePaths, l } from './test-utils';
import { toolkitSchema } from './toolkit';

const group = (overrides: Record<string, unknown> = {}) => ({
  id: 'languages',
  title: l('Languages', 'Langages'),
  items: [
    {
      name: 'TypeScript',
      highlight: {
        label: l('TypeScript, my daily driver', 'TypeScript, mon outil du quotidien'),
        tip: l('Typed end to end.', 'Typé de bout en bout.'),
      },
    },
    { name: 'Python' },
  ],
  ...overrides,
});

describe('toolkitSchema', () => {
  it('accepts valid groups, with and without highlights', () => {
    expect(issuePaths(toolkitSchema, [group()])).toEqual([]);
  });

  it.each([
    ['a group without items', [group({ items: [] })], '0.items'],
    ['a duplicate group id', [group(), group({ items: [{ name: 'Go' }] })], '1.id'],
    ['a technology in two columns', [group(), group({ id: 'other' })], '1.items.0.name'],
    [
      'an accessible name that does not start with the visible name (WCAG 2.5.3)',
      [
        group({
          items: [
            {
              name: 'TypeScript',
              highlight: {
                label: l('TypeScript, my daily driver', 'Mon outil du quotidien'),
                tip: l('Tip.', 'Astuce.'),
              },
            },
          ],
        }),
      ],
      '0.items.0.highlight.label.fr',
    ],
    [
      'a highlight without a tip',
      [group({ items: [{ name: 'Go', highlight: { label: l('Go, fast', 'Go, rapide') } }] })],
      '0.items.0.highlight.tip',
    ],
  ])('rejects %s', (_label, input, path) => {
    expect(issuePaths(toolkitSchema, input)).toContain(path);
  });
});
