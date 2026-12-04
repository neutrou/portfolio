import type { StaticImageData } from 'next/image';
import { z } from 'zod';
import type { Locale } from '@/i18n/config';

/*
 * Building blocks shared by the content schemas (one file per content type in
 * this folder). Types are inferred from the schemas, so a schema is the single
 * source of truth: a malformed entry fails the parse (and therefore
 * `next build`), naming the bad field.
 *
 * Objects are strict: an unknown key (a typo such as `descripton`) is an
 * error, not silently ignored.
 */

/** Visible text: at least one non-space character. */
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

export type Localized<T> = Record<Locale, T>;

/** A calendar month, `YYYY-MM`. Compares correctly as a string. */
export const month = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'expected a month as YYYY-MM (e.g. 2026-04)');

/** Lowercase, URL- and id-safe: used in `data-anchor` ids and query strings. */
export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'expected a lowercase slug (e.g. my-project)');

/** An absolute http(s) link to a real domain. */
export const webUrl = z.url({ protocol: /^https?$/, hostname: z.regexes.domain });

/** A static image import (`import shot from './shot.png'`), which carries its intrinsic size. */
export const staticImage = z.custom<StaticImageData>(
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Partial<StaticImageData>).src === 'string' &&
    typeof (value as Partial<StaticImageData>).width === 'number' &&
    typeof (value as Partial<StaticImageData>).height === 'number',
  'expected a static image import',
);

/** Reports every repeated value in a list, at the repeated entry's path. */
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
