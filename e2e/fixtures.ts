import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type Page } from '@playwright/test';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

type Fixtures = {
  makeAxeBuilder: () => AxeBuilder;
};

export const test = base.extend<Fixtures>({
  makeAxeBuilder: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page }).withTags(AXE_TAGS));
  },
});

/* Turns every project served to the page into a production one, so that the
   "From scratch" filter has nothing to show. */
export async function serveNoScratchProjects(page: Page) {
  await page.route('**/projects?context=scratch', async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const body = html
      .replaceAll('\\"context\\":\\"scratch\\"', '\\"context\\":\\"production\\"')
      .replace(/\\"projectContexts\\":\[[^\]]*\]/, (contexts) =>
        contexts.replaceAll('scratch', 'production'),
      );
    await route.fulfill({ response, body });
  });
}

export { expect };
