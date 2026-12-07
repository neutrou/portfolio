import { describe, expect, it } from 'vitest';
import { experience, processSteps, projects, toolkit } from './index';

/* The real content parses (importing `./index` would throw otherwise). */

describe('content', () => {
  it('projects: production first, then by number', () => {
    const order = projects.map((p) => [p.context === 'production' ? 0 : 1, p.number] as const);
    const sorted = [...order].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    expect(order).toEqual(sorted);
  });

  it('has every section of the About page', () => {
    expect(experience.length).toBeGreaterThan(0);
    expect(toolkit.length).toBeGreaterThan(0);
    expect(processSteps.length).toBeGreaterThan(0);
  });

  it('marks "most used" toolkit items with a tooltip', () => {
    const highlighted = toolkit.flatMap((group) => group.items).filter((item) => item.highlight);
    expect(highlighted.length).toBeGreaterThan(0);
  });
});
