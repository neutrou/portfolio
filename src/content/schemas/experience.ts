import { z } from 'zod';
import { checkUnique, localized, month, richText, slug, text } from './fields';

export const experienceEntrySchema = z
  .strictObject({
    id: slug,
    start: month,
    end: z.union([month, z.literal('present')]),
    role: localized(text),
    org: localized(text),
    summary: localized(richText),
  })
  .refine((entry) => entry.end === 'present' || entry.end >= entry.start, {
    path: ['end'],
    message: 'end is before start',
  });

/** In display order (the timeline isn't sorted by date). */
export const experienceSchema = z.array(experienceEntrySchema).superRefine((entries, ctx) => {
  checkUnique(
    ctx,
    entries,
    'id',
    (entry) => entry.id,
    (i) => [i, 'id'],
  );
});

export type ExperienceEntry = z.infer<typeof experienceEntrySchema>;
