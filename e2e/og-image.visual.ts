import { expect, test } from './fixtures';

// The share image is rendered by next/og, not the browser: compare its bytes as an image.
for (const locale of ['en', 'fr']) {
  test(`share image ${locale}`, async ({ request }) => {
    const response = await request.get(`/${locale}/opengraph-image`);
    expect(await response.body()).toMatchSnapshot(`og-image-${locale}.png`, { maxDiffPixels: 0 });
  });
}
