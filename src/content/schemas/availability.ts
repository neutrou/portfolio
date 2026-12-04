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
    /** The line under "Open to work". */
    role: localized(text),
    where: localized(text),
    from: localized(text),
    languages: localized(text),
  }),
  z.strictObject({
    status: z.literal('booked'),
    /** Shown as a localized month ("March 2027" / "mars 2027"). */
    nextOpening: month,
    replyWithin: localized(text),
  }),
]);

export type Availability = z.infer<typeof availabilitySchema>;
export type AvailabilityInput = z.input<typeof availabilitySchema>;
