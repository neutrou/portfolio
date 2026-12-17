import { describe, expect, it } from 'vitest';
import { availabilitySchema } from '@/content/schemas/availability';
import { site } from './site';

describe('site config', () => {
  it('launches as open to work', () => {
    expect(site.availability.status).toBe('open');
  });

  it('holds a valid availability (the build fails otherwise)', () => {
    expect(availabilitySchema.safeParse(site.availability).success).toBe(true);
  });
});
