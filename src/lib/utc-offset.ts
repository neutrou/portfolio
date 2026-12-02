/**
 * Luxembourg's offset from UTC on a given date, as the ScanHud shows it:
 * "UTC+1" in winter, "UTC+2" in summer (daylight saving).
 * Plain function (no 'use client') so server components can call it too.
 */
export function luxembourgUtcOffset(date: Date): string {
  const offset = new Intl.DateTimeFormat('en', {
    timeZone: 'Europe/Luxembourg',
    timeZoneName: 'shortOffset',
  })
    .formatToParts(date)
    .find((part) => part.type === 'timeZoneName')?.value;
  // Intl writes "GMT+1" (or "GMT" at zero); the design writes "UTC+1".
  return (offset ?? 'GMT+1').replace(/^GMT/, 'UTC');
}
