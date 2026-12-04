import { describe, expect, it } from 'vitest';
import { processSchema } from './process';
import { issuePaths, l } from './test-utils';

describe('processSchema', () => {
  it('accepts valid steps', () => {
    expect(
      issuePaths(processSchema, [{ title: l('Listen.', 'Écouter.'), body: l('a', 'b') }]),
    ).toEqual([]);
  });

  it('rejects an empty list and a missing translation', () => {
    expect(processSchema.safeParse([]).success).toBe(false);
    expect(issuePaths(processSchema, [{ title: { en: 'Listen.' }, body: l('a', 'b') }])).toContain(
      '0.title.fr',
    );
  });
});
