import { expect, test } from './fixtures';

test.beforeEach(async ({ page }) => {
  const response = await page.goto('/kit');
  expect(response?.status()).toBe(200);
});

test('kit renders, is noindex and has no WCAG A/AA violations', async ({
  page,
  makeAxeBuilder,
}) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Kit' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  for (const name of ['Colors', 'Typography', 'Layout', 'Shapes & utilities', 'Motion']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }

  const results = await makeAxeBuilder().analyze();
  expect(results.violations).toEqual([]);
});

test('the reduce-motion toggle stops every animation demo', async ({ page }) => {
  const toggle = page.getByRole('button', { name: /reduce motion/i });
  const demos = page.locator('[data-testid^="animate-"]');
  await expect(demos).toHaveCount(13);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  for (const demo of await demos.all()) {
    await expect(demo).not.toHaveCSS('animation-name', 'none');
  }

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  for (const demo of await demos.all()) {
    await expect(demo).toHaveCSS('animation-name', 'none');
  }
});
