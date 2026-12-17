import { site } from '@/config/site';
import { cx } from '@/lib/cx';

type LogoProps = {
  markClassName?: string;
  nameClassName?: string;
};

/**
 * `className` sets the size and replaces the 36px default (`cx` doesn't
 * resolve conflicts, so a default `size-9` would beat a passed `size-8`).
 */
export function LogoMark({ className = 'size-9' }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cx('block flex-none', className)}>
      <polygon points="0,0 32,0 32,22.4 22.4,32 0,32" className="fill-accent" />
      <polygon
        points="6.73,6.3 12.24,6.3 15.5,16.85 18.76,6.3 24.27,6.3 18.68,24.3 12.32,24.3"
        className="fill-bg"
      />
    </svg>
  );
}

export function Logo({ markClassName, nameClassName }: LogoProps) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark className={markClassName} />
      <span className={cx('font-display font-semibold text-18 tracking-2', nameClassName)}>
        {site.name}
      </span>
    </span>
  );
}
