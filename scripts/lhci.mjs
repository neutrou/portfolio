// Runs Lighthouse CI on the production build (`npm run build` first), with the
// mobile then the desktop preset. One run each: Lighthouse CI takes the median
// per URL, so a single run would mix both presets.
// In GitHub Actions, also uploads the reports to Lighthouse's temporary public
// storage and links them in the job summary.
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { chromium } from '@playwright/test';

const summaryFile = process.env.GITHUB_STEP_SUMMARY;
const linksFile = '.lighthouseci/links.json';

const isRoot = process.getuid?.() === 0;

let failed = false;
for (const formFactor of ['mobile', 'desktop']) {
  console.log(`\nLighthouse, ${formFactor}`);
  rmSync('.lighthouseci', { recursive: true, force: true });

  const { status } = spawnSync(
    'npx',
    [
      'lhci',
      'autorun',
      ...(formFactor === 'desktop' ? ['--collect.settings.preset=desktop'] : []),
      ...(isRoot ? ['--collect.settings.chromeFlags=--no-sandbox'] : []),
      ...(summaryFile ? ['--upload.target=temporary-public-storage'] : []),
    ],
    { stdio: 'inherit', env: { ...process.env, CHROME_PATH: chromium.executablePath() } },
  );
  failed ||= status !== 0;

  if (summaryFile && existsSync(linksFile)) {
    const links = Object.entries(JSON.parse(readFileSync(linksFile, 'utf8')));
    const reports = links.map(([url, report]) => `- [${new URL(url).pathname}](${report})`);
    appendFileSync(summaryFile, `### Lighthouse, ${formFactor}\n\n${reports.join('\n')}\n\n`);
  }
}
process.exit(failed ? 1 : 0);
