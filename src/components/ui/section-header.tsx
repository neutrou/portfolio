import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Eyebrow } from './eyebrow';

/*
 * Numbered section header from the About page: "02 · How I work" (signal,
 * 12px mobile / 13px from md) above an uppercase Chakra Petch 700 title
 * (28px mobile / 32px from md).
 *
 * Renders the label and the heading as siblings, with no wrapper: the gap
 * between them comes from the section's own layout, which /design varies per
 * section. Use the heading's id for the section's aria-labelledby.
 */

type SectionHeaderProps = {
  index: string;
  label: string;
  title: ReactNode;
  titleId: string;
  as?: 'h1' | 'h2';
  /** Size and spacing of the title when it differs (e.g. the big About titles). */
  titleClassName?: string;
  labelClassName?: string;
};

export function SectionHeader({
  index,
  label,
  title,
  titleId,
  as: Heading = 'h2',
  titleClassName = 'text-28 md:text-32',
  labelClassName,
}: SectionHeaderProps) {
  return (
    <>
      <Eyebrow className={cx('text-12 md:text-13', labelClassName)}>
        {index} · {label}
      </Eyebrow>
      <Heading id={titleId} className={cx('font-bold font-display uppercase', titleClassName)}>
        {title}
      </Heading>
    </>
  );
}
