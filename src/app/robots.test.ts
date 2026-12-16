import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
});

async function robotsOn(vercelEnv: string) {
  vi.stubEnv('VERCEL_ENV', vercelEnv);
  const { default: robots } = await import('./robots');
  return robots();
}

describe('robots.txt', () => {
  it.each(['production', ''])(
    'VERCEL_ENV "%s": open to crawlers, with the sitemap',
    async (env) => {
      expect(await robotsOn(env)).toEqual({
        rules: { userAgent: '*', allow: '/' },
        sitemap: 'https://valgrant.dev/sitemap.xml',
      });
    },
  );

  it('closes previews to crawlers', async () => {
    expect(await robotsOn('preview')).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });
});
