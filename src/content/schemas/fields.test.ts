import { describe, expect, it } from 'vitest';
import { localized, month, richText, slug, staticImage, text, webUrl } from './fields';
import { issuePaths } from './test-utils';

describe('text', () => {
  it('rejects empty and blank strings', () => {
    expect(text.safeParse('Ok').success).toBe(true);
    expect(text.safeParse('').success).toBe(false);
    expect(text.safeParse(' \n ').success).toBe(false);
  });
});

describe('richText', () => {
  it.each(['Plain text.', 'One [[highlight]].', 'Two: [[Angular]] and [[.NET]].'])(
    'accepts %j',
    (value) => {
      expect(richText.safeParse(value).success).toBe(true);
    },
  );

  it.each(['Open [[only', 'Close only]]', 'Nested [[a [[b]] c]]', 'Empty [[]]'])(
    'rejects %j',
    (value) => {
      expect(richText.safeParse(value).success).toBe(false);
    },
  );
});

describe('localized', () => {
  const schema = localized(text);

  it('requires every locale and nothing else', () => {
    expect(issuePaths(schema, { en: 'Hi', fr: 'Salut' })).toEqual([]);
    expect(issuePaths(schema, { en: 'Hi' })).toContain('fr');
    expect(issuePaths(schema, { en: 'Hi', fr: 'Salut', de: 'Hallo' })).toContain('');
  });
});

describe('month', () => {
  it.each(['2026-01', '2026-12'])('accepts %j', (value) => {
    expect(month.safeParse(value).success).toBe(true);
  });

  it.each(['2026-00', '2026-13', '2026-4', 'March 2026', '2026-04-01'])('rejects %j', (value) => {
    expect(month.safeParse(value).success).toBe(false);
  });
});

describe('slug', () => {
  it.each(['dashboard', 'my-project-2'])('accepts %j', (value) => {
    expect(slug.safeParse(value).success).toBe(true);
  });

  it.each(['My-Project', 'my_project', '-lead', 'trail-', 'two--dashes', 'with space'])(
    'rejects %j',
    (value) => {
      expect(slug.safeParse(value).success).toBe(false);
    },
  );
});

describe('webUrl', () => {
  it.each(['https://example.com', 'http://example.com/path?q=1', 'https://github.com/neutrou'])(
    'accepts %j',
    (value) => {
      expect(webUrl.safeParse(value).success).toBe(true);
    },
  );

  it.each(['not a url', 'javascript:alert(1)', 'mailto:a@b.co', 'ftp://example.com', '/relative'])(
    'rejects %j',
    (value) => {
      expect(webUrl.safeParse(value).success).toBe(false);
    },
  );
});

describe('staticImage', () => {
  it('accepts a static import and rejects a bare path', () => {
    expect(staticImage.safeParse({ src: '/a.png', width: 16, height: 10 }).success).toBe(true);
    expect(staticImage.safeParse('/a.png').success).toBe(false);
    expect(staticImage.safeParse({ src: '/a.png' }).success).toBe(false);
  });
});
