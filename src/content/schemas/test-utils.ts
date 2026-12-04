import type { z } from 'zod';

/* Helpers for the schema tests in this folder. */

/** Parses `input` and returns the paths of the issues (empty when valid). */
export function issuePaths(schema: z.ZodType, input: unknown): string[] {
  const result = schema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

/** A localized value. */
export const l = (en: string, fr: string) => ({ en, fr });
