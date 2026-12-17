import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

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
