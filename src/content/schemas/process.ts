import { z } from 'zod';
import { localized, text } from './fields';

/** One "How I work" step. Its number ("01"…) is its position. */
export const processStepSchema = z.strictObject({
  title: localized(text),
  body: localized(text),
});

export const processSchema = z.array(processStepSchema).min(1);

export type ProcessStep = z.infer<typeof processStepSchema>;
