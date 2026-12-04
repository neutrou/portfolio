/*
 * Dates as the site shows them, per locale. Content stores months as
 * `YYYY-MM`; they are formatted in UTC so the build machine's time zone can
 * never shift a month.
 */

/** "2027-03" → "March 2027" (en) / "mars 2027" (fr). */
export function formatMonth(month: string, locale: string): string {
  const [year, monthIndex] = month.split('-').map(Number);
  if (!year || !monthIndex) throw new Error(`expected a month as YYYY-MM, got "${month}"`);
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, monthIndex - 1, 1)));
}
