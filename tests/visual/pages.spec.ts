import { test, expect } from '@playwright/test';

/**
 * Visual baselines.
 *
 * Every route that exists, at 390, 1440 and 1920, in both themes. Phase 5 adds
 * the case study and the note as those routes appear.
 *
 * A baseline is meant to fail the first time a token change moves something, so
 * the change can be looked at and the baseline updated on purpose — never
 * blindly (CLAUDE.md §12).
 */

/*
 * Under reduced motion, so a baseline shows the page as a reader ends up
 * seeing it. A full-page screenshot does not scroll, so anything waiting on
 * the reveal observer would be captured still hidden — the footer's address
 * went missing from the first set of these for exactly that reason. Reduced
 * motion also means no animation is caught half-finished, so the baselines
 * are the same every run. That reveals and page fades work is a job for
 * tests/interaction, which can scroll.
 */
test.use({ reducedMotion: 'reduce' });

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/pieces', name: 'pieces' },
  { path: '/info', name: 'info' },
  { path: '/notes', name: 'notes' },
  { path: '/404', name: 'not-found' },
  { path: '/system', name: 'system' },
] as const;

for (const { path, name } of PAGES) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${name} · ${theme}`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate((value) => {
        document.documentElement.dataset['theme'] = value;
      }, theme);
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`, { fullPage: true });
    });
  }
}
