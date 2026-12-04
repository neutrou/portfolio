import { describe, expect, it } from 'vitest';
import { experience, processSteps, projects, toolkit } from './index';

/* The real content parses (importing `./index` would throw otherwise). */

describe('content', () => {
  it('projects are sorted by number, from 01', () => {
    expect(projects.map((project) => project.number)).toEqual(
      projects.map((_, index) => index + 1),
    );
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
