/* Not in utc-offset.tsx: a 'use client' module can't be called from a server component. */
export function luxembourgUtcOffset(date: Date): string {
  // Intl writes "12/7/2026, GMT+1"; the design writes "UTC+1".
  return new Intl.DateTimeFormat('en', {
    timeZone: 'Europe/Luxembourg',
    timeZoneName: 'shortOffset',
  })
    .format(date)
    .replace(/.* GMT/, 'UTC');
}
