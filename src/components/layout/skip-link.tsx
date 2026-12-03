import { cx } from '@/lib/cx';

/*
 * "Skip to content", from the boards: hidden above the viewport until
 * focused, then slides in (top 0.15s, instant with reduced motion). The first
 * tab stop of every page; it targets <main id="main" tabIndex={-1}>.
 */
export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#main"
      className={cx(
        'fixed -top-16 left-3 z-100 inline-flex min-h-11 items-center px-4',
        'bg-accent font-mono text-13 text-bg uppercase tracking-8 no-underline hover:text-bg',
        'transition-[top] duration-150 ease-[ease] motion-reduce:transition-none',
        'focus:top-3 focus:outline-2 focus:outline-signal focus:outline-solid focus:outline-offset-2',
      )}
    >
      {label}
    </a>
  );
}
