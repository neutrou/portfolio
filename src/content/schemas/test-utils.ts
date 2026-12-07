import type { z } from 'zod';

export function issuePaths(schema: z.ZodType, input: unknown): string[] {
  const result = schema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

export const enFr = (en: string, fr: string) => ({ en, fr });
