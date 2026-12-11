// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

/**
 * The production origin. Dimitar has not named the domain yet (CLAUDE.md §2,
 * "Open: the domain"), so until he does this is the address Vercel gave the
 * project: a real origin that the canonical URLs, `og:url`, the sitemap and
 * `robots.txt` can all agree on, instead of example.com pointing nowhere.
 *
 * It is interim, not the decision. It lives here and only here, so naming the
 * domain stays one line.
 */
const SITE = 'https://slavtschev-darkroom.vercel.app';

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
