import { test, expect } from '@playwright/test';

/**
 * Visual baselines.
 *
 * Phase 7 widens this to every page type at 390, 1440 and 1920 in both themes.
 * For now it covers what exists, which is what a baseline is for: it should fail
 * the first time a token change moves something, so the change can be looked at
 * and the baseline updated on purpose — never blindly (CLAUDE.md §12).
 */

const PAGES = [
  { path: '/', name: 'home' },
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
