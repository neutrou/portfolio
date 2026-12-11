import type { StaticImageData } from 'next/image';
import { z } from 'zod';
import type { Locale } from '@/i18n/config';

/* Objects are strict: an unknown key (a typo such as `descripton`) is an error. */

export const text = z.string().regex(/\S/, 'must not be blank');

/**
 * Text that may mark highlighted words as `[[word]]` (rendered in the accent
 * color). Markers must be closed, non-empty and not nested.
 */
export const richText = text.refine(
  (value) => !/\[\[|\]\]/.test(value.replace(/\[\[[^[\]]+\]\]/g, '')),
  'malformed [[highlight]] markup',
);

/** One value per locale. Adding a locale to `i18n/config.ts` makes every entry fail until translated. */
export function localized<T extends z.ZodType>(value: T) {
  return z.strictObject({ en: value, fr: value } satisfies Record<Locale, T>);
}

/** A calendar month, `YYYY-MM`. Compares correctly as a string. */
export const month = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'expected a month as YYYY-MM (e.g. 2026-04)');

/** Lowercase, URL- and id-safe: used in `data-anchor` ids and query strings. */
export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'expected a lowercase slug (e.g. my-project)');

export const staticImage = z.custom<StaticImageData>(
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    'src' in value &&
    typeof value.src === 'string' &&
    'width' in value &&
    typeof value.width === 'number' &&
    'height' in value &&
    typeof value.height === 'number',
  'expected a static image import',
);

export function checkUnique<T>(
  ctx: z.RefinementCtx,
  items: readonly T[],
  what: string,
  pick: (item: T) => unknown,
  path: (index: number) => PropertyKey[],
) {
  const seen = new Set<unknown>();
  items.forEach((item, index) => {
    const value = pick(item);
    if (seen.has(value)) {
      ctx.addIssue({ code: 'custom', path: path(index), message: `duplicate ${what} "${value}"` });
    }
    seen.add(value);
  });
}
