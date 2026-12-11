import { describe, expect, it } from 'vitest';
import { toProjectContext } from './project-contexts';

describe('toProjectContext', () => {
  it.each([
    ['production', 'production'],
    ['scratch', 'scratch'],
    ['Production', null],
    ['', null],
    [null, null],
    [undefined, null],
  ] as const)('%j → %j', (value, context) => {
    expect(toProjectContext(value)).toBe(context);
  });
});
