import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'tailwindcss';

const require = createRequire(import.meta.url);
const globalsCss = resolve(dirname(fileURLToPath(import.meta.url)), '../src/app/globals.css');

async function loadStylesheet(id: string, base: string) {
  const path = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : resolve(base, id);
  return { path, base: dirname(path), content: await readFile(path, 'utf8') };
}

/**
 * Compiles the app's real globals.css (Tailwind + tokens + utilities) with the
 * actual Tailwind compiler. `build(candidates)` returns the CSS for those classes.
 */
export async function compileGlobals(): Promise<(candidates: string[]) => string> {
  const compiler = await compile(await readFile(globalsCss, 'utf8'), {
    base: dirname(globalsCss),
    loadStylesheet,
  });
  return (candidates) => compiler.build(candidates);
}

/** The selector Tailwind generates for a class name (escapes `/`, `.`, `:`, `[`…). */
export function selectorFor(candidate: string): string {
  return `.${candidate.replace(/[/.:[\]()#%,]/g, '\\$&')}`;
}
