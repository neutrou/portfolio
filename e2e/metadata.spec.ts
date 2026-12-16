import { expect, test } from './fixtures';

const SITE = 'https://valgrant.dev';

const pages = [
  { path: '', title: { en: 'Victor Algranti', fr: 'Victor Algranti' } },
  {
    path: '/projects',
    title: { en: 'Projects · Victor Algranti', fr: 'Projets · Victor Algranti' },
  },
  { path: '/about', title: { en: 'About · Victor Algranti', fr: 'À propos · Victor Algranti' } },
] as const;

test.describe('page metadata', () => {
  test.skip(({ isMobile }) => isMobile, 'Same document on every viewport');

  for (const { path, title } of pages) {
    for (const locale of ['en', 'fr'] as const) {
      test(`/${locale}${path}: title, canonical and hreflang alternates`, async ({ page }) => {
        await page.goto(`/${locale}${path}`);
        await expect(page).toHaveTitle(title[locale]);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          'href',
          `${SITE}/${locale}${path}`,
        );
        const alternates = await page
          .locator('link[rel="alternate"][hreflang]')
          .evaluateAll((links) =>
            links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]),
          );
        expect(alternates).toEqual([
          ['en', `${SITE}/en${path}`],
          ['fr', `${SITE}/fr${path}`],
          ['x-default', `${SITE}/en${path}`],
        ]);
      });

      test(`/${locale}${path}: Open Graph and Twitter card repeat the title and description`, async ({
        page,
      }) => {
        await page.goto(`/${locale}${path}`);
        const description = await page.locator('meta[name="description"]').getAttribute('content');
        const content = (selector: string) =>
          page
            .locator(`meta[${selector}]`)
            .evaluateAll((metas) => metas.map((meta) => meta.getAttribute('content')));
        const otherLocale = { en: 'fr_FR', fr: 'en_US' }[locale];
        expect({
          'og:title': await content('property="og:title"'),
          'og:description': await content('property="og:description"'),
          'og:url': await content('property="og:url"'),
          'og:site_name': await content('property="og:site_name"'),
          'og:type': await content('property="og:type"'),
          'og:locale': await content('property="og:locale"'),
          'og:locale:alternate': await content('property="og:locale:alternate"'),
          'twitter:card': await content('name="twitter:card"'),
          'twitter:title': await content('name="twitter:title"'),
          'twitter:description': await content('name="twitter:description"'),
        }).toEqual({
          'og:title': [title[locale]],
          'og:description': [description],
          'og:url': [`${SITE}/${locale}${path}`],
          'og:site_name': ['Victor Algranti'],
          'og:type': ['website'],
          'og:locale': [{ en: 'en_US', fr: 'fr_FR' }[locale]],
          'og:locale:alternate': [otherLocale],
          'twitter:card': ['summary_large_image'],
          'twitter:title': [title[locale]],
          'twitter:description': [description],
        });
      });
    }
  }

  test('every page has its own title within a locale, and its own description in every locale', async ({
    page,
  }) => {
    const descriptions: (string | null)[] = [];
    for (const locale of ['en', 'fr'] as const) {
      const titles: string[] = [];
      for (const { path } of pages) {
        await page.goto(`/${locale}${path}`);
        titles.push(await page.title());
        descriptions.push(await page.locator('meta[name="description"]').getAttribute('content'));
      }
      expect(new Set(titles).size, locale).toBe(pages.length);
    }
    for (const description of descriptions) expect(description?.trim()).toBeTruthy();
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  test('no analytics outside the live site (the script exists only on Vercel)', async ({
    page,
  }) => {
    const insights: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/_vercel/insights')) insights.push(request.url());
    });
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('script[src*="/_vercel/insights"]')).toHaveCount(0);
    expect(insights).toEqual([]);
  });
});

test.describe('icons and web manifest', () => {
  test.skip(({ isMobile }) => isMobile, 'Same document on every viewport');

  for (const path of ['/en', '/fr/about', '/en/nope']) {
    test(`${path}: links the favicon, SVG icon, Apple touch icon and manifest, each served with its type`, async ({
      page,
      request,
    }) => {
      await page.goto(path);
      const links = await page
        .locator(
          'head link[rel="icon"], head link[rel="apple-touch-icon"], head link[rel="manifest"]',
        )
        .evaluateAll((elements) =>
          elements.map((link) => ({
            rel: link.getAttribute('rel'),
            href: link.getAttribute('href') ?? '',
            sizes: link.getAttribute('sizes'),
          })),
        );
      expect(links.map(({ rel, href, sizes }) => [rel, href.split('?')[0], sizes])).toEqual([
        ['manifest', '/manifest.webmanifest', null],
        ['icon', '/favicon.ico', '48x48'],
        ['icon', '/icon.svg', 'any'],
        ['apple-touch-icon', '/apple-icon.png', '180x180'],
      ]);

      const types = await Promise.all(
        links.map(async ({ href }) => {
          const response = await request.get(href);
          expect(response.status(), href).toBe(200);
          expect((await response.body()).length, href).toBeGreaterThan(0);
          return response.headers()['content-type'];
        }),
      );
      expect(types).toEqual([
        'application/manifest+json',
        'image/x-icon',
        'image/svg+xml',
        'image/png',
      ]);
    });
  }

  test('the manifest is valid JSON and its icons are served as PNG', async ({ request }) => {
    const response = await request.get('/manifest.webmanifest');
    expect(response.status()).toBe(200);
    const manifest = await response.json();
    expect(manifest).toMatchObject({
      name: 'Victor Algranti',
      start_url: '/',
      display: 'standalone',
      background_color: '#0a0b10',
      theme_color: '#0a0b10',
    });
    expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual([
      '192x192',
      '512x512',
    ]);
    for (const icon of manifest.icons) {
      const image = await request.get(icon.src);
      expect(image.status(), icon.src).toBe(200);
      expect(image.headers()['content-type'], icon.src).toBe('image/png');
    }
  });
});

test.describe('share image', () => {
  test.skip(({ isMobile }) => isMobile, 'Same document on every viewport');

  for (const { path } of pages) {
    for (const locale of ['en', 'fr'] as const) {
      test(`/${locale}${path}: Open Graph and Twitter point to the ${locale} image`, async ({
        page,
      }) => {
        await page.goto(`/${locale}${path}`);
        const content = async (selector: string) =>
          page.locator(`meta[${selector}]`).getAttribute('content');
        const image = await content('property="og:image"');
        expect(image).toMatch(new RegExp(`^${SITE}/${locale}/opengraph-image\\?\\w+$`));
        expect({
          type: await content('property="og:image:type"'),
          width: await content('property="og:image:width"'),
          height: await content('property="og:image:height"'),
          alt: await content('property="og:image:alt"'),
          twitter: await content('name="twitter:image"'),
        }).toEqual({
          type: 'image/png',
          width: '1200',
          height: '630',
          alt: 'Victor Algranti',
          twitter: image,
        });
      });
    }
  }

  for (const locale of ['en', 'fr']) {
    test(`/${locale}/opengraph-image: a 1200x630 PNG`, async ({ request }) => {
      const response = await request.get(`/${locale}/opengraph-image`);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('image/png');
      const png = await response.body();
      // Width and height: the two big-endian 32-bit words after the IHDR tag.
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    });
  }
});

test.describe('search engines', () => {
  test.skip(({ isMobile }) => isMobile, 'Same document on every viewport');

  test('/robots.txt lets crawlers in and points to the sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/plain');
    const lines = (await response.text()).split('\n').filter(Boolean);
    expect(lines).toEqual(['User-Agent: *', 'Allow: /', `Sitemap: ${SITE}/sitemap.xml`]);
  });

  test('/sitemap.xml lists each page in each locale, with its translations', async ({
    page,
    request,
  }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/xml');
    const xml = await response.text();

    await page.goto('/en');
    const entries = await page.evaluate((source) => {
      const sitemap = new DOMParser().parseFromString(source, 'application/xml');
      return [...sitemap.querySelectorAll('url')].map((url) => ({
        loc: url.querySelector('loc')?.textContent,
        alternates: [...url.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')].map(
          (link) => [link.getAttribute('hreflang'), link.getAttribute('href')],
        ),
      }));
    }, xml);
    expect(entries).toEqual(
      pages.flatMap(({ path }) =>
        ['en', 'fr'].map((locale) => ({
          loc: `${SITE}/${locale}${path}`,
          alternates: [
            ['en', `${SITE}/en${path}`],
            ['fr', `${SITE}/fr${path}`],
            ['x-default', `${SITE}/en${path}`],
          ],
        })),
      ),
    );

    for (const { loc } of entries) {
      const { pathname } = new URL(loc ?? '');
      expect((await request.get(pathname, { maxRedirects: 0 })).status(), pathname).toBe(200);
    }
  });

  for (const [locale, jobTitle] of [
    ['en', 'Fullstack software engineer'],
    ['fr', 'Ingénieur logiciel fullstack'],
  ]) {
    for (const { path } of pages) {
      test(`/${locale}${path}: describes the person as JSON-LD`, async ({ page }) => {
        await page.goto(`/${locale}${path}`);
        const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
        expect(blocks.map((block) => JSON.parse(block))).toEqual([
          {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: 'Victor Algranti',
            url: `${SITE}/`,
            jobTitle,
            sameAs: ['https://github.com/neutrou', 'https://www.linkedin.com/in/victor-algranti'],
            knowsLanguage: ['fr', 'en'],
            address: { '@type': 'PostalAddress', addressCountry: 'LU' },
            affiliation: { '@type': 'EducationalOrganization', name: '42 Luxembourg' },
          },
        ]);
      });
    }
  }
});
