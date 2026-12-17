import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    {
      // Next imports an image as an object, Vite as a URL string.
      name: 'next-static-images',
      enforce: 'pre',
      load: (id) =>
        id.endsWith('.png')
          ? `export default ${JSON.stringify({ src: id, width: 1600, height: 900 })}`
          : undefined,
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // The real package throws outside React Server Components.
      'server-only': fileURLToPath(new URL('./test/server-only.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'next.config.test.ts'],
    setupFiles: ['./test/setup.ts'],
    restoreMocks: true,
    unstubGlobals: true,
  },
});
