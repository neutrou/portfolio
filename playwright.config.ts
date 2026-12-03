import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env['CI']);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  // Visual baselines are committed under e2e/__screenshots__ with no platform
  // suffix: they're always generated and compared inside the Playwright Docker
  // image (CI, or `npm run e2e:update` / `e2e:visual` locally), so they're stable.
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}{ext}',
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      // No pixel may differ: rendering is deterministic in the pinned Docker
      // image, and a ratio would hide small regressions (a broken clip-path is
      // a few hundred pixels on a multi-million-pixel page).
      maxDiffPixels: 0,
    },
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      // Screenshot comparisons (*.visual.ts). Report-only in CI until step 32.
      // Each test picks its viewport; desktop is the default.
      name: 'visual',
      testMatch: /.*\.visual\.ts$/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  webServer: {
    // Always test the production build, never `next dev`. CI builds in its own
    // step first, so there it only needs to start the server.
    command: isCI
      ? `npm run start -- --port ${PORT}`
      : `npm run build && npm run start -- --port ${PORT}`,
    // Readiness probe: must answer 2xx/3xx. `/` has no page of its own (every
    // route is under /[locale]), so probe a real page.
    url: `${baseURL}/en`,
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
