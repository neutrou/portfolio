import { describe, expect, it } from 'vitest';
import { enFr, issuePaths } from './test-utils';
import { toolkitSchema } from './toolkit';

const group = (overrides: Record<string, unknown> = {}) => ({
  id: 'languages',
  title: enFr('Languages', 'Langages'),
  items: [
    {
      name: 'TypeScript',
      mostUsed: {
        ariaLabel: enFr('TypeScript, my daily driver', 'TypeScript, mon outil du quotidien'),
        tooltip: enFr('Typed end to end.', 'Typé de bout en bout.'),
      },
    },
    { name: 'Python' },
  ],
  ...overrides,
});

describe('toolkitSchema', () => {
  it('accepts valid groups, with and without most used items', () => {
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
              mostUsed: {
                ariaLabel: enFr('TypeScript, my daily driver', 'Mon outil du quotidien'),
                tooltip: enFr('Tip.', 'Astuce.'),
              },
            },
          ],
        }),
      ],
      '0.items.0.mostUsed.ariaLabel.fr',
    ],
    [
      'a most used item without a tooltip',
      [group({ items: [{ name: 'Go', mostUsed: { label: enFr('Go, fast', 'Go, rapide') } }] })],
      '0.items.0.mostUsed.tooltip',
    ],
  ])('rejects %s', (_label, input, path) => {
    expect(issuePaths(toolkitSchema, input)).toContain(path);
  });
});
