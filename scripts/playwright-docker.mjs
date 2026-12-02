// Runs the visual Playwright project inside the official Playwright image, the
// same environment as CI, so screenshots match the committed baselines.
//   npm run e2e:visual            compare against the baselines
//   npm run e2e:update            regenerate the baselines
// Extra arguments are passed to `playwright test`.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const version = pkg.devDependencies['@playwright/test'];
const image = `mcr.microsoft.com/playwright:v${version}-noble`;

// Rootless Docker maps the container's root to the current user. Standard
// Docker needs `-u`, otherwise the build output and screenshots end up owned by root.
const security = execFileSync('docker', ['info', '--format', '{{json .SecurityOptions}}'], {
  encoding: 'utf8',
});
const user =
  security.includes('name=rootless') || !process.getuid
    ? []
    : ['-u', `${process.getuid()}:${process.getgid()}`];

const { status } = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '--ipc=host',
    ...user,
    '-e',
    'HOME=/tmp',
    '-v',
    `${process.cwd()}:/work`,
    '-w',
    '/work',
    image,
    'npx',
    'playwright',
    'test',
    '--project=visual',
    ...process.argv.slice(2),
  ],
  { stdio: 'inherit' },
);
process.exit(status ?? 1);
