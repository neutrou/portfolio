import { cx } from '@/lib/cx';

/*
 * The parent must be positioned. The lines add to the size: a 28px bracket
 * with 3px lines is 31px across. Set the size per breakpoint with
 * className="[--corner:20px] md:[--corner:28px]".
 */

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

const POSITION: Record<Corner, string> = {
  'top-left': '-top-px -left-px',
  'top-right': '-top-px -right-px',
  'bottom-left': '-bottom-px -left-px',
  'bottom-right': '-bottom-px -right-px',
};

/* Full class names, so Tailwind finds them. */
const EDGES: Record<2 | 3, Record<Corner, string>> = {
  2: {
    'top-left': 'border-t-2 border-l-2',
    'top-right': 'border-t-2 border-r-2',
    'bottom-left': 'border-b-2 border-l-2',
    'bottom-right': 'border-r-2 border-b-2',
  },
  3: {
    'top-left': 'border-t-3 border-l-3',
    'top-right': 'border-t-3 border-r-3',
    'bottom-left': 'border-b-3 border-l-3',
    'bottom-right': 'border-r-3 border-b-3',
  },
};

const COLOR = {
  accent: 'border-accent',
  signal: 'border-signal',
} as const;

type CornerBracketsProps = {
  corners: readonly Corner[];
  color: keyof typeof COLOR;
  weight?: 2 | 3;
  className?: string;
};

export const ALL_CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
export const DIAGONAL_CORNERS = ['top-left', 'bottom-right'] as const;

export function CornerBrackets({ corners, color, weight = 3, className }: CornerBracketsProps) {
  return corners.map((corner) => (
    <span
      key={corner}
      aria-hidden="true"
      data-corner={corner}
      className={cx(
        'pointer-events-none absolute box-content size-[var(--corner,22px)]',
        POSITION[corner],
        EDGES[weight][corner],
        COLOR[color],
        className,
      )}
    />
  ));
}
