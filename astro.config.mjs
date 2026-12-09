// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

/**
 * The production origin. Dimitar has not named the domain yet, so it lives here
 * and only here (CLAUDE.md §2, "Open: the domain"). Change this one line when he does.
 */
const SITE = 'https://example.com';

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'directory' },
  integrations: [
    mdx(),
    sitemap({
      // /system is a working tool, not a page for visitors.
      filter: (page) => !page.includes('/system'),
    }),
  ],
  vite: {
    resolve: {
      alias: {
        // fileURLToPath, not URL.pathname: pathname percent-encodes, and a
        // checkout in a directory with a space in its name would not resolve.
        '~': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  },
  devToolbar: { enabled: false },
});
