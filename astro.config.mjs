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
  markdown: {
    /*
     * No syntax palette. A highlighter's theme is a second design system
     * arriving with its own colours and its own dark ground — and its own
     * contrast: the default one set comments at #6A737D on #24292E, which is
     * 3.04:1 and fails WCAG AA. The canvas sets code in one ink with the
     * comment muted (Note.dc.html), which is §3.8 and passes.
     *
     * `css-variables` makes Shiki emit `var(--astro-code-*)` instead of hex,
     * so Code.astro answers with tokens and nothing here holds a colour.
     */
    shikiConfig: { theme: 'css-variables' },
  },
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
