/*
 * The `[[…]]` markup content uses for highlighted words:
 * "Learned [[Angular]] and [[.NET]]" → "Learned ", Angular, " and ", .NET.
 * Content schemas reject malformed markers, so any text that reaches the
 * page is well-formed.
 */

export type TextPart = {
  text: string;
  highlight: boolean;
  /** Position in the source text: a stable React key. */
  start: number;
};

const MARKER = /\[\[([^[\]]+)\]\]/g;

/** Splits text into plain and highlighted parts, in order, without empty parts. */
export function splitHighlights(source: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of source.matchAll(MARKER)) {
    if (match.index > last) {
      parts.push({ text: source.slice(last, match.index), highlight: false, start: last });
    }
    parts.push({ text: match[1] ?? '', highlight: true, start: match.index });
    last = match.index + match[0].length;
  }
  if (last < source.length) {
    parts.push({ text: source.slice(last), highlight: false, start: last });
  }
  return parts;
}

/** The text as read, without markers (e.g. for an accessible name or a meta description). */
export function stripHighlights(source: string): string {
  return source.replace(MARKER, '$1');
}
