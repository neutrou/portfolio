// @vitest-environment node
import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import nextConfig from './next.config';

afterEach(() => {
  vi.unstubAllEnvs();
});

async function headersOf(path: string) {
  const response = await unstable_getResponseFromNextConfig({
    url: `https://valgrant.dev${path}`,
    nextConfig,
  });
  return response.headers;
}

describe('response headers', () => {
  it.each(['/', '/en', '/fr/about', '/en/nope', '/robots.txt', '/icon-192.png'])(
    '%s gets the security headers',
    async (path) => {
      const headers = await headersOf(path);
      expect(headers.get('content-security-policy')).toContain("default-src 'self'");
      expect(headers.get('x-content-type-options')).toBe('nosniff');
    },
  );

  it('keeps previews, and only previews, out of search engines', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect((await headersOf('/en')).get('x-robots-tag')).toBe('noindex');
    for (const vercelEnv of ['production', undefined]) {
      vi.stubEnv('VERCEL_ENV', vercelEnv);
      expect((await headersOf('/en')).has('x-robots-tag'), vercelEnv).toBe(false);
    }
  });

  it('allows eval in `next dev` only', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect((await headersOf('/en')).get('content-security-policy')).toContain("'unsafe-eval'");
    vi.stubEnv('NODE_ENV', 'production');
    expect((await headersOf('/en')).get('content-security-policy')).not.toContain("'unsafe-eval'");
  });
});
