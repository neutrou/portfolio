import { z } from 'zod';
import { checkUnique, localized, month, richText, slug, text } from './fields';

const quoteSchema = z.strictObject({
  text: localized(text),
  relation: localized(text),
  name: text,
  role: localized(text),
  org: localized(text),
  translationNote: localized(text.optional()),
});

export const experienceEntrySchema = z
  .strictObject({
    id: slug,
    start: month,
    end: month.optional(),
    role: localized(text),
    org: localized(text),
    summary: localized(richText),
    quote: quoteSchema.optional(),
  })
  .refine((entry) => entry.end === undefined || entry.end >= entry.start, {
    path: ['end'],
    message: 'end is before start',
  });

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
