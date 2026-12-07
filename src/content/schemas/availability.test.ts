import { describe, expect, it } from 'vitest';
import { availabilitySchema } from './availability';
import { enFr, issuePaths } from './test-utils';

const open = {
  status: 'open',
  role: enFr('Freelance work', 'Missions freelance'),
  where: enFr('Remote', 'À distance'),
  from: enFr('Now', 'Dès maintenant'),
  languages: enFr('FR · EN', 'FR · EN'),
};

const booked = {
  status: 'booked',
  nextOpening: '2027-03',
  replyWithin: enFr('1-2 days', '1 à 2 jours'),
};

describe('availabilitySchema', () => {
  it('accepts both statuses', () => {
    expect(issuePaths(availabilitySchema, open)).toEqual([]);
    expect(issuePaths(availabilitySchema, booked)).toEqual([]);
  });

  it.each([
    ['a nextOpening that is not YYYY-MM', { ...booked, nextOpening: 'March 2027' }, 'nextOpening'],
    ['an impossible nextOpening month', { ...booked, nextOpening: '2027-00' }, 'nextOpening'],
    ['a booked status without nextOpening', { ...booked, nextOpening: undefined }, 'nextOpening'],
    ['open fields on a booked status', { ...booked, where: open.where }, ''],
    ['an unknown status', { ...open, status: 'busy' }, 'status'],
    ['a missing French "where"', { ...open, where: { en: 'Remote' } }, 'where.fr'],
  ])('rejects %s', (_label, input, path) => {
    expect(issuePaths(availabilitySchema, input)).toContain(path);
  });
});
