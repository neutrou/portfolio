import { cx } from '@/lib/cx';

/*
 * Thick L-shaped marks on the corners of a box (hero, ScanHud, toolkit panel,
 * availability cards). From /design: 3px lines sitting 1px outside the box,
 * over its 1px border. The parent must be positioned (`relative`).
 *
 * Size is the --corner variable (default 22px), so it can change per
 * breakpoint: className="[--corner:20px] md:[--corner:28px]". The design uses
 * 18, 20, 22 and 28px.
 */

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

const POSITION: Record<Corner, string> = {
  'top-left': '-top-px -left-px border-t-3 border-l-3',
  'top-right': '-top-px -right-px border-t-3 border-r-3',
  'bottom-left': '-bottom-px -left-px border-b-3 border-l-3',
  'bottom-right': '-bottom-px -right-px border-r-3 border-b-3',
};

const COLOR = {
  accent: 'border-accent',
  signal: 'border-signal',
} as const;

type CornerBracketsProps = {
  corners: readonly Corner[];
  color: keyof typeof COLOR;
  className?: string;
};

/** The corner sets the design uses. */
export const ALL_CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
export const DIAGONAL_CORNERS = ['top-left', 'bottom-right'] as const;

export function CornerBrackets({ corners, color, className }: CornerBracketsProps) {
  return corners.map((corner) => (
    <span
      key={corner}
      aria-hidden="true"
      data-corner={corner}
      className={cx(
        'pointer-events-none absolute size-[var(--corner,22px)]',
        POSITION[corner],
        COLOR[color],
        className,
      )}
    />
  ));
}
