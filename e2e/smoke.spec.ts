import { expect, test } from './fixtures';

for (const locale of ['en', 'fr']) {
  test(`/${locale} home loads and has no WCAG A/AA violations`, async ({
    page,
    makeAxeBuilder,
  }) => {
    const response = await page.goto(`/${locale}`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Victor Algranti');
    await expect(page.getByRole('main')).toBeVisible();

    const results = await makeAxeBuilder().analyze();
    expect(results.violations).toEqual([]);
  });
}
