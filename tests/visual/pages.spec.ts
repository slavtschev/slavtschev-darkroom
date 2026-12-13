import { test, expect, type Page } from '@playwright/test';

/**
 * Visual baselines.
 *
 * One of every page type, at 390, 1440 and 1920, in both themes: the five
 * pages that stand alone, plus a case study, a note, a piece and a filtered
 * board — the four that are one of many, where the first entry stands for the
 * shape they all share.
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
  { path: '/work/storytel', name: 'case-study' },
  { path: '/notes/after-effects-plugin', name: 'note' },
  { path: '/pieces/piece-one', name: 'piece' },
  { path: '/pieces/type/identity', name: 'pieces-filtered' },
] as const;

/*
 * /system is not in that list, and is shot section by section below.
 *
 * It is 47,000px tall, and Chromium will not paint an image that far outside
 * the viewport however hard the page is scrolled or decoded first — the Media
 * and Card covers came out as empty boxes, which is worse than no baseline,
 * because an empty box matches an empty box on the day the picture breaks.
 * An element screenshot scrolls to what it is shooting, so it paints.
 *
 * Section by section is the better test anyway: a failure says which part of
 * the system moved, instead of invalidating one 2MB stitch of all of it.
 */

/**
 * Load every lazy image before the shutter opens.
 *
 * A full-page screenshot does not scroll, so an image below the fold is never
 * asked for and lands in the baseline as an empty box — which then passes
 * forever, including on the day the image breaks. Walking the page down and
 * back is the only way to make the baseline mean anything.
 */
async function loadEverything(page: Page): Promise<void> {
  await page.evaluate(async () => {
    /*
     * Eager and synchronous first: lazy images below the fold are never asked
     * for, and `decoding="async"` lets the browser throw the decoded pixels
     * away again on a page this tall.
     */
    for (const img of document.images) {
      img.loading = 'eager';
      img.decoding = 'sync';
    }

    const step = window.innerHeight;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(r));
    }
    window.scrollTo(0, 0);

    await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
  });

  /* Nothing should be left unloaded, and nothing should have failed. */
  const broken = await page.evaluate(() =>
    [...document.images]
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.currentSrc || img.src),
  );
  expect(broken, 'every image loaded').toEqual([]);
}

async function setTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
  await page.evaluate((value) => {
    document.documentElement.dataset['theme'] = value;
  }, theme);
}

for (const { path, name } of PAGES) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${name} · ${theme}`, async ({ page }) => {
      await page.goto(path);
      await setTheme(page, theme);
      await loadEverything(page);
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`, { fullPage: true });
    });
  }
}

for (const theme of ['light', 'dark'] as const) {
  test(`system · ${theme}`, async ({ page }) => {
    await page.goto('/system');
    await setTheme(page, theme);
    await loadEverything(page);

    const ids = await page.evaluate(() =>
      [...document.querySelectorAll('main section[id]')].map((el) => el.id),
    );
    expect(ids.length, 'the style guide has sections to shoot').toBeGreaterThan(5);

    for (const id of ids) {
      const section = page.locator(`#${id}`);
      await section.scrollIntoViewIfNeeded();
      await expect(section).toHaveScreenshot(`${id}-${theme}.png`);
    }
  });
}
