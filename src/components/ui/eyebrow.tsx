import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

/*
 * Mono uppercase label (the `eyebrow` utility): section labels, the hero
 * kicker, "Selected work"… Colors from /design: signal (section labels),
 * fg-subtle (kicker, contact labels), signal-muted (availability "Available"),
 * accent-muted (availability "Booked").
 * Size differs per use and breakpoint: pass it through className
 * (e.g. "text-12 md:text-13").
 */

const TONE = {
  signal: 'text-signal',
  subtle: 'text-fg-subtle',
  'signal-muted': 'text-signal-muted',
  'accent-muted': 'text-accent-muted',
} as const;

type EyebrowProps = {
  as?: 'span' | 'p' | 'h3';
  tone?: keyof typeof TONE;
  className?: string;
  children: ReactNode;
};

export function Eyebrow({
  as: Element = 'span',
  tone = 'signal',
  className,
  children,
}: EyebrowProps) {
  return <Element className={cx('eyebrow', TONE[tone], className)}>{children}</Element>;
}
