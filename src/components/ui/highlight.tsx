import { Fragment } from 'react';
import { cx } from '@/lib/cx';

const MARKER = /\[\[([^[\]]+)\]\]/g;

function splitHighlights(source: string) {
  const parts: { text: string; highlight: boolean; start: number }[] = [];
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

type HighlightProps = {
  text: string;
  highlightClassName?: string;
};

export function Highlight({ text, highlightClassName }: HighlightProps) {
  return splitHighlights(text).map((part) =>
    part.highlight ? (
      <span key={part.start} className={cx('text-accent', highlightClassName)}>
        {part.text}
      </span>
    ) : (
      <Fragment key={part.start}>{part.text}</Fragment>
    ),
  );
}
