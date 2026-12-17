import { describe, expect, it } from 'vitest';
import { isKitEnabled } from './is-kit-enabled';

describe('isKitEnabled', () => {
  it('is off on the production site', () => {
    expect(isKitEnabled('production')).toBe(false);
  });

  it.each([
    ['a Vercel preview (dev branch)', 'preview'],
    ['vercel dev', 'development'],
    ['local and CI builds (unset)', undefined],
  ])('is on for %s', (_label, env) => {
    expect(isKitEnabled(env)).toBe(true);
  });
});
