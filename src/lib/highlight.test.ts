import { describe, expect, it } from 'vitest';
import { splitHighlights, stripHighlights } from './highlight';

describe('splitHighlights', () => {
  it('splits plain and highlighted parts in order', () => {
    expect(splitHighlights('Learned [[Angular]] and [[.NET]] on the job.')).toEqual([
      { text: 'Learned ', highlight: false, start: 0 },
      { text: 'Angular', highlight: true, start: 8 },
      { text: ' and ', highlight: false, start: 19 },
      { text: '.NET', highlight: true, start: 24 },
      { text: ' on the job.', highlight: false, start: 32 },
    ]);
  });

  it('has no empty parts at the edges or between adjacent highlights', () => {
    expect(splitHighlights('[[20+]][[150]]').map((part) => part.text)).toEqual(['20+', '150']);
  });

  it('returns plain text as one part, and nothing for an empty string', () => {
    expect(splitHighlights('No markers.')).toEqual([
      { text: 'No markers.', highlight: false, start: 0 },
    ]);
    expect(splitHighlights('')).toEqual([]);
  });

  it('keeps spaces and punctuation inside a highlight', () => {
    expect(splitHighlights('From [[web apps]] to [[low-level]].')[1]?.text).toBe('web apps');
  });
});

describe('stripHighlights', () => {
  it('removes the markers and keeps the words', () => {
    expect(stripHighlights('Over [[150]] people, [[20+]] events.')).toBe(
      'Over 150 people, 20+ events.',
    );
  });
});
