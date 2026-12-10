import { defineConfig, devices } from '@playwright/test';

/**
 * Visual baselines cover each page type at the three reference widths
 * (CLAUDE.md §9) in both themes. Interaction tests drive the islands.
 */
/* PORT=… when 4321 is taken — by a dev server, or by a run that outlived its shell. */
const PORT = Number(process.env['PORT'] ?? 4321);

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : [['list']],
  expect: {
    toHaveScreenshot: {
      /*
       * 0.1%, not the 1% this started at.
       *
       * At 1% the Info hero changed colour — the passage behind the found
       * words, 40px type across the top of the page — and every baseline
       * still passed, because two lines of text on a page thousands of
       * pixels tall are well under a hundredth of it. A baseline that cannot
       * see that is not doing the one job it has.
       *
       * Some slack is still needed for text antialiasing between runs, which
       * is what is left here.
       */
      maxDiffPixelRatio: 0.001,
      animations: 'disabled',
      caret: 'hide',
    },
  },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'wide',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    },
  ],
  /*
   * Tests run against the production build, not the dev server: that is what
   * visitors get, and it is the only place where dev-only behaviour (the
   * ?direction= preview) is correctly absent.
   *
   * --ignore-lock because Astro 7 keeps a lock file for its background servers,
   * and a dev server that was killed rather than stopped leaves one behind. A
   * stale lock would make preview exit immediately and the whole run fail with
   * "webServer exited early".
   */
  webServer: {
    command: `npm run build && npx astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
