import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * The axe pass (CLAUDE.md §11, phase 7).
 *
 * Every page type, in both themes, against WCAG 2.2 A, AA and axe's own
 * best-practice rules. Both themes because half of what axe can prove is
 * contrast, and the two themes are two different sets of colours.
 *
 * axe is a floor, not a ceiling: it cannot see whether the found words read as
 * a sentence or whether the squares mean anything. Those are the keyboard and
 * reduced-motion tests in tests/interaction.
 */

/*
 * Under reduced motion, where `motion.page` is 0 and the content is at its
 * resting opacity from the first frame.
 *
 * Without this, axe samples the page mid-fade and reads every colour blended
 * towards the ground: muted came back as #979797 rather than #6B6B6B, and
 * every page "failed" contrast. WCAG judges the resting state, which is what
 * this measures — and it is the state a reader spends all but half a second
 * in. The fade itself is covered by tests/interaction.
 */
test.use({ reducedMotion: 'reduce' });

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/pieces', name: 'pieces' },
  { path: '/pieces/type/identity', name: 'pieces filtered' },
  { path: '/pieces/piece-one', name: 'piece' },
  { path: '/info', name: 'info' },
  { path: '/notes', name: 'notes' },
  { path: '/notes/after-effects-plugin', name: 'note' },
  { path: '/work/storytel', name: 'case study' },
  { path: '/404', name: 'not found' },
  { path: '/system', name: 'system' },
] as const;

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

function audit(page: Page): AxeBuilder {
  return new AxeBuilder({ page }).withTags(TAGS);
}

/** What axe found, as something a person can act on. */
function readable(violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']): string {
  return violations
    .map((one) => {
      const where = one.nodes
        .map((node) => {
          /* axe's own numbers — which colour, which ratio, what was needed. */
          const why = (node.failureSummary ?? '')
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line && !line.startsWith('Fix'))
            .join('; ');
          return `      ${node.target.join(' ')}\n        ${why}`;
        })
        .join('\n');
      return `  ${one.id} (${one.impact}) — ${one.help}\n    ${one.helpUrl}\n${where}`;
    })
    .join('\n\n');
}

for (const { path, name } of PAGES) {
  for (const theme of ['light', 'dark'] as const) {
    test(`axe · ${name} · ${theme}`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate((value) => {
        document.documentElement.dataset['theme'] = value;
      }, theme);

      const { violations } = await audit(page).analyze();
      expect(readable(violations), `${name} in ${theme} has no axe violations`).toBe('');
    });
  }
}

/*
 * The states axe never sees on a static page: a piece open over the board, and
 * the phone menu open. Both put new markup in front of everything else, which
 * is exactly where a trap or an unlabelled control would matter most.
 */
test('axe · a piece open over the board', async ({ page }) => {
  await page.goto('/pieces');
  await page.locator('[data-board] a[href]').first().click();
  await expect(page.locator('dialog[data-layer]')).toBeVisible();

  const { violations } = await audit(page).analyze();
  expect(readable(violations), 'the open viewer has no axe violations').toBe('');
});

test('axe · the phone menu open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.menu > summary').click();
  await expect(page.locator('.menu[open] .panel')).toBeVisible();

  const { violations } = await audit(page).analyze();
  expect(readable(violations), 'the open menu has no axe violations').toBe('');
});
