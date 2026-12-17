import type { Route } from 'next';
import Link from 'next/link';
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/cx';

/*
 * Sizes other than the defaults are CSS variables set through `className`, so
 * they can change per breakpoint without fighting the defaults: --btn-h,
 * --btn-px, --btn-fs, --btn-gap and --notch (primary).
 * e.g. className="[--btn-px:22px] md:[--btn-h:52px]".
 * Secondary buttons take `btn-h-56` / `btn-h-52` instead of --btn-h, so the
 * brackets are drawn for that height (see Bracket below).
 */

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary';

/** Forces the look of an interaction state, for the kit's state matrix only. */
export type ButtonForcedState = 'hover' | 'active' | 'focus';

type ExternalHref = `http://${string}` | `https://${string}` | `mailto:${string}` | `#${string}`;

type CommonProps = {
  variant: ButtonVariant;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  forceState?: ButtonForcedState;
};

/**
 * `T` is the literal href, inferred at the call site like next/link does: a
 * bare `Route` only matches static routes, and every page is under /[locale].
 */
type LinkTarget<T extends string> =
  | { href: Route<T>; download?: never }
  | { href: ExternalHref; download?: never }
  | { href: `/${string}`; download: string | true };

type ButtonAsLink<T extends string = string> = CommonProps &
  LinkTarget<T> &
  Pick<ComponentPropsWithoutRef<'a'>, 'target' | 'rel' | 'aria-label' | 'id'>;

type ButtonAsButton = CommonProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof CommonProps | 'href'> & { href?: never };

type ButtonProps<T extends string = string> = ButtonAsLink<T> | ButtonAsButton;

const BASE = 'cursor-pointer disabled:cursor-not-allowed';

/*
 * Primary: the clip-path would also clip the focus outline, so the root stays
 * unclipped and carries the shift and the ring; the inner face carries the
 * clip, the fill and the type.
 */
const PRIMARY = cx(
  'group/button inline-flex no-underline',
  'transition-[transform]',
  'hover:[transform:translate(2px,-2px)] data-[state=hover]:[transform:translate(2px,-2px)]',
  'active:[transform:none] data-[state=active]:[transform:none]',
  'motion-reduce:hover:[transform:none] motion-reduce:data-[state=hover]:[transform:none]',
  'disabled:[transform:none]',
  'focus-visible:outline-offset-4 data-[state=focus]:outline-offset-4',
);

const PRIMARY_FACE = cx(
  'clip-notch inline-flex items-center gap-[var(--btn-gap,12px)] px-[var(--btn-px,26px)] min-h-[var(--btn-h,56px)]',
  'bg-accent font-bold font-display text-[length:var(--btn-fs,16px)] text-bg uppercase tracking-6',
  'transition-[background-color]',
  'group-hover/button:bg-accent-hover group-data-[state=hover]/button:bg-accent-hover',
  'group-active/button:bg-accent-active group-data-[state=active]/button:bg-accent-active',
  'group-disabled/button:bg-line group-disabled/button:text-fg-disabled',
);

const SECONDARY = cx(
  'group/button relative inline-flex px-1 text-signal no-underline',
  'focus-visible:outline-offset-6 data-[state=focus]:outline-offset-6',
);

const SECONDARY_FACE = cx(
  'clip-hex inline-flex items-center gap-[var(--btn-gap,10px)] px-[var(--btn-px,36px)] min-h-[var(--btn-h,52px)]',
  'bg-signal/10 font-display font-semibold text-[length:var(--btn-fs,16px)] text-signal uppercase tracking-6',
  'transition-[background-color]',
  'group-hover/button:bg-signal-hover group-data-[state=hover]/button:bg-signal-hover',
  'group-active/button:bg-signal-active group-data-[state=active]/button:bg-signal-active',
  'group-disabled/button:bg-surface-disabled group-disabled/button:text-fg-disabled',
);

const TERTIARY = cx(
  'inline-flex items-center gap-[var(--btn-gap,8px)] px-[var(--btn-px,4px)] min-h-[var(--btn-h,44px)]',
  'font-mono text-[length:var(--btn-fs,13px)] text-fg-muted uppercase tracking-6',
  'underline decoration-2 decoration-transparent underline-offset-6',
  'transition-[color,text-decoration-color]',
  'hover:text-fg hover:decoration-accent data-[state=hover]:text-fg data-[state=hover]:decoration-accent',
  'active:text-fg-subtle data-[state=active]:text-fg-subtle',
  'disabled:text-fg-faint disabled:no-underline',
  'data-[state=focus]:outline-offset-4',
);

/** Forced focus mirrors the global :focus-visible ring (utilities.css); each variant sets its offset. */
const FORCED_FOCUS =
  'data-[state=focus]:outline-2 data-[state=focus]:outline-signal data-[state=focus]:outline-solid';

const ROOT: Record<ButtonVariant, string> = {
  primary: PRIMARY,
  secondary: SECONDARY,
  tertiary: TERTIARY,
};

/**
 * One drawing per designed height (52px, 56px): a stretched drawing, even with
 * the same points, renders its edges slightly differently. Both are in the
 * markup; `btn-h-56` / `btn-h-52` show the matching one. Any other height
 * stretches the 52px drawing.
 */
const BRACKET_POINTS = {
  52: {
    left: '28,1.5 16.6,1.5 1.5,26 16.6,50.5 28,50.5',
    right: '2,1.5 13.4,1.5 28.5,26 13.4,50.5 2,50.5',
  },
  56: {
    left: '28,1.5 16.6,1.5 1.5,28 16.6,54.5 28,54.5',
    right: '2,1.5 13.4,1.5 28.5,28 13.4,54.5 2,54.5',
  },
} as const;

function Bracket({ side, height }: { side: 'left' | 'right'; height: 52 | 56 }) {
  return (
    <svg
      width="30"
      viewBox={`0 0 30 ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      data-bracket={height}
      className={cx(
        'absolute top-0 z-1 h-full overflow-visible stroke-signal group-disabled/button:stroke-line',
        side === 'left' ? 'left-0' : 'right-0',
        height === 56 && 'hidden',
      )}
    >
      <polyline
        points={BRACKET_POINTS[height][side]}
        fill="none"
        strokeWidth="3"
        strokeLinejoin="miter"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Content({ variant, children }: { variant: ButtonVariant; children: ReactNode }) {
  if (variant === 'tertiary') return children;
  if (variant === 'primary') return <span className={PRIMARY_FACE}>{children}</span>;
  return (
    <>
      <Bracket side="left" height={52} />
      <Bracket side="left" height={56} />
      <span className={SECONDARY_FACE}>{children}</span>
      <Bracket side="right" height={52} />
      <Bracket side="right" height={56} />
    </>
  );
}

const isPlainAnchor = (href: string, download: unknown) =>
  download !== undefined || /^(https?:|mailto:|#)/.test(href);

export function Button<T extends string>(props: ButtonProps<T>) {
  const { variant, children, className, forceState, ...rest } = props;
  const classes = cx(BASE, ROOT[variant], FORCED_FOCUS, className);
  const content = <Content variant={variant}>{children}</Content>;

  if (rest.href !== undefined) {
    const { href, download, ...anchorProps } = rest as ButtonAsLink<T>;
    const shared = { ...anchorProps, className: classes, 'data-state': forceState };
    if (isPlainAnchor(href, download)) {
      return (
        <a href={href} download={download} {...shared}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href as Route<T>} {...shared}>
        {content}
      </Link>
    );
  }

  const { type = 'button', ...buttonProps } = rest as Omit<ButtonAsButton, keyof CommonProps>;
  return (
    <button type={type} {...buttonProps} className={classes} data-state={forceState}>
      {content}
    </button>
  );
}
