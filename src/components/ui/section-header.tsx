import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Eyebrow } from './eyebrow';

/*
 * The label and the heading are siblings, with no wrapper: the gap between
 * them comes from the section's own layout, which /design varies per section.
 */

type SectionHeaderProps = {
  index: string;
  label: string;
  title: ReactNode;
  titleId: string;
  as?: 'h1' | 'h2';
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
        {`${index} · ${label}`}
      </Eyebrow>
      <Heading id={titleId} className={cx('font-bold font-display uppercase', titleClassName)}>
        {title}
      </Heading>
    </>
  );
}
