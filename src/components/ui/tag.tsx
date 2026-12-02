import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

/*
 * Small labels from the ProjectCard board:
 *   stack     technology chips under a project (bordered, mono 12px, muted)
 *   category  project category badge on the screenshot (dark fill, mono 11px
 *             caps, cyan)
 * Stack tags sit in a list, so they render as <li> with `as="li"`.
 */

const VARIANT = {
  stack: 'px-2.5 py-1 font-mono text-12 text-fg-muted',
  category: 'bg-bg px-2 py-1 font-mono text-11 text-signal uppercase tracking-8',
} as const;

type TagProps = {
  variant: keyof typeof VARIANT;
  as?: 'span' | 'li';
  className?: string;
  children: ReactNode;
};

export function Tag({ variant, as: Element = 'span', className, children }: TagProps) {
  return (
    <Element className={cx('border border-line', VARIANT[variant], className)}>{children}</Element>
  );
}
