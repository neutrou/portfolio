# portfolio

Source of [valgrant.dev](https://valgrant.dev), the portfolio of Victor Algranti. A static site in English and French, with its content in typed files that are checked at build time.

**Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS v4, Zod. Biome for linting and formatting, Vitest and Playwright for tests, Lighthouse CI for budgets. Hosted on Vercel.

## Setup

You need [nvm](https://github.com/nvm-sh/nvm), or the Node version in [`.nvmrc`](.nvmrc) installed another way. Docker is only needed for the visual tests.

```sh
git clone https://github.com/neutrou/portfolio.git
cd portfolio
nvm install                       # installs and selects the version in .nvmrc
npm ci
npx playwright install chromium   # browser for the e2e tests and Lighthouse
npm run dev
```

The site runs on http://localhost:3000, which redirects to `/en` or `/fr`. There are no environment variables to set.

If Chromium fails to start on Linux because of missing system libraries, run `npx playwright install-deps chromium` (needs root).

## Scripts

| Command              | What it does                                                          |
| -------------------- | --------------------------------------------------------------------- |
| `npm run dev`        | Development server                                                    |
| `npm run build`      | Production build                                                      |
| `npm run start`      | Serves the production build                                           |
| `npm run check`      | `typecheck`, `lint` and `test` in a row                               |
| `npm run typecheck`  | Generates the route types, then runs `tsc`                            |
| `npm run lint`       | Biome, without changing files                                         |
| `npm run format`     | Biome, applying formatting and safe fixes                             |
| `npm test`           | Unit and component tests                                              |
| `npm run test:watch` | The same, in watch mode                                               |
| `npm run e2e`        | Builds the site, then runs the Playwright tests on desktop and mobile |
| `npm run e2e:visual` | Compares screenshots with the baselines, in Docker                    |
| `npm run e2e:update` | Regenerates the baselines, in Docker                                  |
| `npm run lhci`       | Lighthouse audits on mobile and desktop. Run `npm run build` first    |

`npm run skyline` regenerates the 404 illustration from a design file that isn't in this repository.

## Folder map

```
src/
  app/          routes and metadata files (sitemap, robots, manifest, share image)
  components/   ui/ for generic components, layout/ for the header, footer and logo
  features/     one folder per area: home, projects, about, availability, not-found, kit, og-image
  content/      projects, experience, toolkit and process, with their Zod schemas
  config/       site.ts (contact details, CV, availability), env.ts (Vercel variables)
  i18n/         locales, dictionaries, language negotiation
  lib/          small shared functions
  styles/       design tokens and custom utilities
  proxy.ts      redirects URLs without a locale, serves the localized 404
e2e/            Playwright tests, and the visual baselines in __screenshots__/
scripts/        Node scripts behind the npm commands
assets/fonts/   fonts for the share image
public/         files served as they are
```

Unit tests sit next to the file they test.

`/en/kit` shows the design tokens and every component state. It exists everywhere except in production, where it is a 404.

## Changing content

Content is validated when it loads: a missing translation, a duplicate slug or a wrong path fails `npm run check` or the build, with the path to the field.

Some tests check the real content, and the visual baselines show it. After a content change, run `npm run format`, update the tests that fail and [regenerate the baselines](#visual-tests).

### Add a project

1. Put the screenshot in `src/content/images/projects/<slug>.png`. It is shown at 16:9 and cropped to fit.
2. Add an entry to [`src/content/projects.ts`](src/content/projects.ts):

   ```ts
   import myProject from './images/projects/my-project.png';

   {
     slug: 'my-project',
     number: 11,
     category: 'web-app',
     context: 'production',
     year: 2026,
     teamSize: 1,
     title: { en: '...', fr: '...' },
     description: { en: '...', fr: '...' },
     stack: ['TypeScript'],
     image: myProject,
   }
   ```

`slug` and `number` must be unique. `category` is `web-app`, `interface`, `open-source`, `system` or `ai`. `context` is `production` or `scratch`: it drives the filter, and production projects are listed first. Without an `image`, the page shows a placeholder.

### Change availability

Edit `availability` in [`src/config/site.ts`](src/config/site.ts). The chip on Home, the card on About and the share image all read it. When booked, it takes these fields instead:

```ts
availability: availabilitySchema.parse({
  status: 'booked',
  nextOpening: '2027-03',
  replyWithin: { en: '...', fr: '...' },
} satisfies AvailabilityInput),
```

Social networks cache share images, so an old one can stay visible until they fetch the page again.

## Languages

Every page exists under `/en` and `/fr`. A URL without a locale redirects to the language chosen earlier with the switcher, then the browser's, then English.

- Interface text is in [`src/i18n/dictionaries/`](src/i18n/dictionaries). `en.ts` defines the keys, and a key missing from `fr.ts` fails the typecheck.
- Content text holds both languages side by side: `{ en: '...', fr: '...' }`.
- `[[word]]` highlights a word, in the texts that support it: the headings and paragraphs that already use it, and the experience summaries.

## Testing

- **Unit and component tests** (`npm test`): logic, schemas, components, design tokens.
- **E2E tests** (`npm run e2e`): the production build in Chromium at desktop and mobile sizes, covering navigation, languages, accessibility (axe, keyboard, reduced motion), metadata and security headers. If a server already runs on port 3100, the tests use it without rebuilding.
- **Lighthouse** (`npm run lhci`): scores and size budgets, set in [`lighthouserc.json`](lighthouserc.json).

### Visual tests

`npm run e2e:visual` compares screenshots with `e2e/__screenshots__/`, and no pixel may differ. It runs in the same Docker image as CI, because fonts render differently from one system to another.

After an intended visual change, run `npm run e2e:update`, look at each changed image, and commit them with the change.

When upgrading `@playwright/test`, change the image tag in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) to the same version.

## CI and deployment

Branches are merged into `dev` by pull request, and `dev` into `main`. On both, CI runs the typecheck, Biome, the unit tests, the build, the e2e and visual tests, and Lighthouse. When Playwright fails, its report is attached to the run.

Vercel deploys from Git:

- `main` is production, at [valgrant.dev](https://valgrant.dev).
- `dev` has a preview, which search engines are told not to index.
- Other branches aren't deployed.
