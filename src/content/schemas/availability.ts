import { z } from 'zod';
import { localized, month, text } from './fields';

/**
 * The single availability switch, read by the hero chip, the contact card and
 * the share image. Only the facts that change with the situation live here;
 * fixed wording (headings, labels) lives in the dictionaries.
 */
export const availabilitySchema = z.discriminatedUnion('status', [
  z.strictObject({
    status: z.literal('open'),
    role: localized(text),
    where: localized(text),
    from: localized(text),
    languages: localized(text),
  }),
  z.strictObject({
    status: z.literal('booked'),
    nextOpening: month,
    replyWithin: localized(text),
  }),
]);

export type Availability = z.infer<typeof availabilitySchema>;
export type AvailabilityInput = z.input<typeof availabilitySchema>;
