/**
 * The dev kit exists everywhere except the production site: `npm run dev`,
 * local/CI builds (e2e and visual tests use it) and Vercel previews (`dev`).
 * Vercel sets VERCEL_ENV at build time; it is unset locally and in CI.
 */
export function isKitEnabled(vercelEnv: string | undefined = process.env['VERCEL_ENV']): boolean {
  return vercelEnv !== 'production';
}
