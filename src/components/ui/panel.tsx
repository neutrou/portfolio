import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/cx';

/* Positioned, so CornerBrackets can be placed inside. */

const TONE = {
  surface: 'bg-surface',
  hud: 'bg-hud',
} as const;

type PanelProps = {
  as?: 'div' | 'section' | 'article' | 'li';
  tone?: keyof typeof TONE;
  className?: string;
  children: ReactNode;
} & Pick<HTMLAttributes<HTMLElement>, 'id' | 'aria-labelledby' | 'aria-label' | 'aria-hidden'>;

export function Panel({
  as: Element = 'div',
  tone = 'surface',
  className,
  children,
  ...rest
}: PanelProps) {
  return (
    <Element {...rest} className={cx('relative border border-line', TONE[tone], className)}>
      {children}
    </Element>
  );
}
