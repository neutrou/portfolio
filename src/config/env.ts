import 'server-only';
import { z } from 'zod';

/*
 * The only environment the site reads: the system variables Vercel sets at
 * build time. All optional: locally and in CI none is set, and the site
 * builds as the production domain.
 */

const DEFAULT_SITE_URL = 'https://valgrant.dev';

/** A bare host, as Vercel gives it: "valgrant.dev", "portfolio-abc.vercel.app". */
const host = z
  .string()
  .regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/i, 'expected a bare host, without scheme or path');

const schema = z.object({
  VERCEL_ENV: z.enum(['production', 'preview', 'development']).optional(),
  /** The production domain (the shortest custom one once attached). */
  VERCEL_PROJECT_PRODUCTION_URL: host.optional(),
  /** This deployment's own URL. */
  VERCEL_URL: host.optional(),
});

export type Env = {
  /** The live site (`VERCEL_ENV=production`): analytics on. */
  isProduction: boolean;
  /** The origin canonical and alternate URLs resolve against. */
  siteUrl: URL;
};

export function parseEnv(source: Record<string, string | undefined>): Env {
  // An empty variable counts as unset.
  const read = (key: keyof z.infer<typeof schema>) => source[key] || undefined;
  const result = schema.safeParse({
    VERCEL_ENV: read('VERCEL_ENV'),
    VERCEL_PROJECT_PRODUCTION_URL: read('VERCEL_PROJECT_PRODUCTION_URL'),
    VERCEL_URL: read('VERCEL_URL'),
  });
  if (!result.success) {
    throw new Error(`Invalid Vercel environment:\n${z.prettifyError(result.error)}`);
  }
  const vars = result.data;
  const isProduction = vars.VERCEL_ENV === 'production';
  // A preview points at itself, so its links and (later) its share images work there.
  const deployedHost = isProduction ? vars.VERCEL_PROJECT_PRODUCTION_URL : vars.VERCEL_URL;
  return {
    isProduction,
    siteUrl: new URL(deployedHost ? `https://${deployedHost}` : DEFAULT_SITE_URL),
  };
}

export const env = parseEnv(process.env);
