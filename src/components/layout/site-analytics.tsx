import { Analytics } from '@vercel/analytics/next';
import { env } from '@/config/env';

/**
 * Vercel Web Analytics (cookieless, so no consent banner), on the live site
 * only. Its script is served at /_vercel/insights by Vercel deployments, so
 * anywhere else it would 404; previews stay out of the numbers.
 */
export function SiteAnalytics({ enabled = env.isProduction }: { enabled?: boolean }) {
  return enabled ? <Analytics /> : null;
}
