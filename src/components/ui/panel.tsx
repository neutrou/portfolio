import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/cx';

/*
 * The bordered box the design builds most blocks from (hero, process steps,
 * toolkit, contact, project cards): 1px `line` border on `surface`, or on
 * `hud` for the ScanHud. Positioned, so CornerBrackets can be placed inside.
 * Padding and layout differ per use: pass them through className.
 */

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
