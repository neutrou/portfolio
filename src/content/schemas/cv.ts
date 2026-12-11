import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import type { Locale } from '@/i18n/config';

const cvPath = z
  .templateLiteral(['/cv/', z.string(), '.pdf'])
  .refine(
    (path) => existsSync(join(process.cwd(), 'public', path)),
    'no such file in public/ (drop the PDF into public/cv/)',
  );

/** A locale without a CV shows the download button disabled. */
export const cvSchema = z.strictObject({
  en: cvPath.optional(),
  fr: cvPath.optional(),
} satisfies Record<Locale, z.ZodOptional<typeof cvPath>>);

export type CvInput = z.input<typeof cvSchema>;
