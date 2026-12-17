import { Fragment } from 'react';
import { cx } from '@/lib/cx';

const MARKER = /\[\[([^[\]]+)\]\]/g;

export function splitHighlights(source: string) {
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

const TONE = {
  accent: 'text-accent',
  signal: 'text-signal',
} as const;

type HighlightProps = {
  text: string;
  tone?: keyof typeof TONE;
  highlightClassName?: string;
};

export function Highlight({ text, tone = 'accent', highlightClassName }: HighlightProps) {
  return splitHighlights(text).map((part) =>
    part.highlight ? (
      <span key={part.start} className={cx(TONE[tone], highlightClassName)}>
        {part.text}
      </span>
    ) : (
      <Fragment key={part.start}>{part.text}</Fragment>
    ),
  );
}
