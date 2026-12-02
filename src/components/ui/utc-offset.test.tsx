import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { luxembourgUtcOffset } from '@/lib/utc-offset';
import { UtcOffset } from './utc-offset';

afterEach(() => {
  vi.useRealTimers();
});

describe('luxembourgUtcOffset', () => {
  it.each([
    ['January (winter time)', '2027-01-15T12:00:00Z', 'UTC+1'],
    ['July (summer time)', '2027-07-15T12:00:00Z', 'UTC+2'],
    ['just before the spring change', '2027-03-28T00:59:00Z', 'UTC+1'],
    ['just after the spring change', '2027-03-28T01:00:00Z', 'UTC+2'],
    ['just after the autumn change', '2027-10-31T01:00:00Z', 'UTC+1'],
  ])('%s → %s', (_label, iso, expected) => {
    expect(luxembourgUtcOffset(new Date(iso))).toBe(expected);
  });
});

describe('UtcOffset', () => {
  it.each([
    ['January', '2027-01-15T12:00:00Z', 'UTC+1'],
    ['July', '2027-07-15T12:00:00Z', 'UTC+2'],
  ])('shows the current offset once mounted (%s)', (_label, now, expected) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(now));
    // Built in the other season: the browser corrects it after hydration.
    const builtWith = expected === 'UTC+1' ? 'UTC+2' : 'UTC+1';
    render(
      <span data-testid="label">
        <UtcOffset initial={builtWith} />
      </span>,
    );
    expect(screen.getByTestId('label')).toHaveTextContent(expected);
  });
});
