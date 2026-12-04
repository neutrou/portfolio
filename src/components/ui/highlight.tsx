import { Fragment } from 'react';
import { cx } from '@/lib/cx';
import { splitHighlights } from '@/lib/highlight';

/*
 * Renders content text with its `[[…]]` words in the accent color, as in the
 * About prose and timeline. Some highlights must not wrap (e.g. "web apps",
 * "low-level" in the timeline): pass `whitespace-nowrap` through className.
 */

type HighlightProps = {
  text: string;
  /** Extra classes for every highlighted word. */
  className?: string;
};

export function Highlight({ text, className }: HighlightProps) {
  return splitHighlights(text).map((part) =>
    part.highlight ? (
      <span key={part.start} className={cx('text-accent', className)}>
        {part.text}
      </span>
    ) : (
      <Fragment key={part.start}>{part.text}</Fragment>
    ),
  );
}
