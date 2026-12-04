import type { Route } from 'next';
import Link from 'next/link';
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/cx';

/*
 * Button, from the Buttons board (/design). Three variants:
 *   primary    yellow fill, cut corners (Chakra Petch 700)
 *   secondary  cyan hexagon between two angled brackets (Chakra Petch 600)
 *   tertiary   quiet mono link, yellow underline on hover
 *
 * Renders <a> when given `href` (next/link for site pages, plain <a> for
 * external, mailto:, in-page #hash and file downloads), otherwise <button>.
 * `disabled` exists only on the <button> form.
 *
 * Sizing: the board's values are the defaults. Pages that use other sizes set
 * CSS variables through `className`, per breakpoint if needed, without
 * fighting the defaults:
 *   --btn-h     min height        primary 56px · secondary 52px · tertiary 44px
 *   --btn-px    horizontal pad    26px · 36px · 4px
 *   --btn-fs    font size         16px · 16px · 13px
 *   --btn-gap   label-icon gap    12px · 10px · 8px
 *   --notch     corner cut        14px (primary only)
 * e.g. className="[--btn-px:22px] md:[--btn-h:52px] md:[--btn-px:28px]".
 * Icons (components/ui/icons.tsx) are passed as children, after the label.
 */

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary';

/**
 * Forces the look of an interaction state. Only for the dev kit's state matrix
 * (and its visual tests); never set it on site pages.
 */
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
  /** A page of the site: rendered with next/link (typed routes). */
  | { href: Route<T>; download?: never }
  /** External page, email, or an anchor on the same page: plain <a>. */
  | { href: ExternalHref; download?: never }
  /** A static file to download (e.g. /cv/…pdf): <a download>. */
  | { href: `/${string}`; download: string | true };

export type ButtonAsLink<T extends string = string> = CommonProps &
  LinkTarget<T> &
  Pick<ComponentPropsWithoutRef<'a'>, 'target' | 'rel' | 'aria-label' | 'id'>;

export type ButtonAsButton = CommonProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof CommonProps | 'href'> & { href?: never };

export type ButtonProps<T extends string = string> = ButtonAsLink<T> | ButtonAsButton;

const BASE = 'cursor-pointer disabled:cursor-not-allowed';

/*
 * Primary: the clip-path would also clip the focus outline (the design's own
 * CSS has this problem). So the root stays unclipped and carries the shift
 * and the 4px-offset ring (as in the design's CSS); the inner face
 * carries the clip, the fill and the type.
 */
const PRIMARY = cx(
  'group/button inline-flex no-underline',
  'transition-[transform] duration-150 ease-[ease]',
  'hover:[transform:translate(2px,-2px)] data-[state=hover]:[transform:translate(2px,-2px)]',
  'active:[transform:none] data-[state=active]:[transform:none]',
  'motion-reduce:hover:[transform:none] motion-reduce:data-[state=hover]:[transform:none]',
  'disabled:[transform:none]',
  'focus-visible:outline-offset-4 data-[state=focus]:outline-offset-4',
);

const PRIMARY_FACE = cx(
  'clip-notch inline-flex items-center gap-[var(--btn-gap,12px)] px-[var(--btn-px,26px)] min-h-[var(--btn-h,56px)]',
  'bg-accent font-bold font-display text-[length:var(--btn-fs,16px)] text-bg uppercase tracking-6',
  'transition-[background-color] duration-150 ease-[ease]',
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
  'transition-[background-color] duration-150 ease-[ease]',
  'group-hover/button:bg-signal-hover group-data-[state=hover]/button:bg-signal-hover',
  'group-active/button:bg-signal-active group-data-[state=active]/button:bg-signal-active',
  'group-disabled/button:bg-surface-disabled group-disabled/button:text-fg-disabled',
);

const TERTIARY = cx(
  'inline-flex items-center gap-[var(--btn-gap,8px)] px-[var(--btn-px,4px)] min-h-[var(--btn-h,44px)]',
  'font-mono text-[length:var(--btn-fs,13px)] text-fg-muted uppercase tracking-6',
  'underline decoration-2 decoration-transparent underline-offset-6',
  'transition-[color,text-decoration-color] duration-150 ease-[ease]',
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
 * One angled bracket of the secondary button. The design draws them for a
 * 52px button (and redraws them for 56px); here the drawing is stretched
 * vertically between its stroke centres (1.5px from top and bottom), which
 * reproduces the design's points exactly at any height. The stroke stays 3px.
 */
function Bracket({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      width="30"
      viewBox="0 1.5 30 49"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cx(
        'absolute top-[1.5px] z-1 h-[calc(100%-3px)] overflow-visible stroke-signal group-disabled/button:stroke-line',
        side === 'left' ? 'left-0' : 'right-0',
      )}
    >
      <polyline
        points={
          side === 'left'
            ? '28,1.5 16.6,1.5 1.5,26 16.6,50.5 28,50.5'
            : '2,1.5 13.4,1.5 28.5,26 13.4,50.5 2,50.5'
        }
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
      <Bracket side="left" />
      <span className={SECONDARY_FACE}>{children}</span>
      <Bracket side="right" />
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
