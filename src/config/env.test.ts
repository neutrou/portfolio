import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

describe('parseEnv', () => {
  it('builds as the production domain when nothing is set (local, CI)', () => {
    const env = parseEnv({});
    expect(env.isProduction).toBe(false);
    expect(env.isPreview).toBe(false);
    expect(env.siteUrl.href).toBe('https://valgrant.dev/');
  });

  it('production: the production domain, analytics on', () => {
    const env = parseEnv({
      VERCEL_ENV: 'production',
      VERCEL_PROJECT_PRODUCTION_URL: 'valgrant.dev',
      VERCEL_URL: 'portfolio-abc123.vercel.app',
    });
    expect(env.isProduction).toBe(true);
    expect(env.isPreview).toBe(false);
    expect(env.siteUrl.href).toBe('https://valgrant.dev/');
  });

  it('preview: its own deployment URL, analytics off', () => {
    const env = parseEnv({
      VERCEL_ENV: 'preview',
      VERCEL_PROJECT_PRODUCTION_URL: 'valgrant.dev',
      VERCEL_URL: 'portfolio-git-dev-neutrou.vercel.app',
    });
    expect(env.isProduction).toBe(false);
    expect(env.isPreview).toBe(true);
    expect(env.siteUrl.href).toBe('https://portfolio-git-dev-neutrou.vercel.app/');
  });

  it('treats empty variables as unset', () => {
    expect(parseEnv({ VERCEL_ENV: '', VERCEL_URL: '' }).siteUrl.href).toBe('https://valgrant.dev/');
  });

  it.each([
    ['an unknown VERCEL_ENV', { VERCEL_ENV: 'staging' }, 'VERCEL_ENV'],
    ['a URL instead of a host', { VERCEL_URL: 'https://x.vercel.app' }, 'VERCEL_URL'],
    [
      'a host with a path',
      { VERCEL_PROJECT_PRODUCTION_URL: 'valgrant.dev/en' },
      'VERCEL_PROJECT_PRODUCTION_URL',
    ],
  ])('fails the build on %s, naming the variable', (_label, source, name) => {
    expect(() => parseEnv(source)).toThrow(name);
  });
});
