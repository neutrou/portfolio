import { cx } from '@/lib/cx';

/* Targets <main id="main" tabIndex={-1}>. */
export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#main"
      className={cx(
        'fixed -top-16 left-3 z-100 inline-flex min-h-11 items-center px-4',
        'bg-accent font-mono text-13 text-bg uppercase tracking-8 no-underline hover:text-bg',
        'transition-[top] motion-reduce:transition-none',
        'focus:top-3 focus:outline-2 focus:outline-signal focus:outline-solid focus:outline-offset-2',
      )}
    >
      {label}
    </a>
  );
}
