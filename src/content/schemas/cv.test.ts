import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cvSchema } from './cv';
import { issuePaths } from './test-utils';

const existsSync = vi.hoisted(() => vi.fn((path: string) => path.endsWith('cv-en.pdf')));
vi.mock('node:fs', () => ({ existsSync }));

afterEach(() => existsSync.mockClear());

describe('cvSchema', () => {
  it('accepts no CV, or a PDF that exists under public/cv/', () => {
    expect(issuePaths(cvSchema, {})).toEqual([]);
    expect(issuePaths(cvSchema, { en: '/cv/cv-en.pdf' })).toEqual([]);
    expect(existsSync).toHaveBeenCalledWith(join(process.cwd(), 'public', '/cv/cv-en.pdf'));
  });

  it.each([
    ['a missing file', { fr: '/cv/cv-fr.pdf' }, 'fr'],
    ['a path outside /cv/', { en: '/files/cv-en.pdf' }, 'en'],
    ['a file that is not a PDF', { en: '/cv/cv-en.docx' }, 'en'],
    ['a relative path', { en: 'cv/cv-en.pdf' }, 'en'],
    ['an unknown locale', { de: '/cv/cv-en.pdf' }, ''],
  ])('rejects %s', (_, input, path) => {
    expect(issuePaths(cvSchema, input)).toEqual([path]);
  });
});
