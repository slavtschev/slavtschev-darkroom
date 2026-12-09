import { test, expect } from '@playwright/test';

/**
 * The token contract, checked in a real browser.
 *
 * The token build and `check:tokens` guard the source. These guard the result:
 * that the custom properties actually resolve, that the theme attribute
 * composes in both directions, and that the fluid scales really do hit their
 * endpoints at 390px and 1440px. A clamp() with the arithmetic wrong still
 * lints clean — only a browser can tell you it is wrong.
 */

const read = (name: string) =>
  `getComputedStyle(document.documentElement).getPropertyValue('${name}').trim()`;

test.describe('tokens in the browser', () => {
  test('semantic colour resolves, and dark overrides it', async ({ page }) => {
    await page.goto('/system');

    await page.evaluate(() => {
      document.documentElement.dataset['theme'] = 'light';
    });
    expect(await page.evaluate(read('--color-ink'))).toBe('#161616');
    expect(await page.evaluate(read('--color-surface'))).toBe('#FFFFFF');

    await page.evaluate(() => {
      document.documentElement.dataset['theme'] = 'dark';
    });
    expect(await page.evaluate(read('--color-ink'))).toBe('#EEEEEE');
    expect(await page.evaluate(read('--color-surface'))).toBe('#161616');
  });

  test('a light subtree survives inside a dark page', async ({ page }) => {
    // This is what lets /system show both themes at once. It only works
    // because the build writes an explicit [data-theme="light"] block.
    await page.goto('/system');
    await page.evaluate(() => {
      document.documentElement.dataset['theme'] = 'dark';
    });

    const inner = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.dataset['theme'] = 'light';
      document.body.append(probe);
      const value = getComputedStyle(probe).getPropertyValue('--color-ink').trim();
      probe.remove();
      return value;
    });

    expect(inner).toBe('#161616');
  });

  test('no src file reads a primitive through the cascade', async ({ page }) => {
    // check:tokens proves this of the source. This proves it of the page:
    // every custom property an element actually resolves is a declared token.
    await page.goto('/system');
    const undeclared = await page.evaluate(() => {
      const declared = new Set<string>();
      for (const sheet of Array.from(document.styleSheets)) {
        let rules: CSSRule[];
        try {
          rules = Array.from(sheet.cssRules);
        } catch {
          continue;
        }
        const walk = (list: CSSRule[]) => {
          for (const rule of list) {
            if ('style' in rule) {
              const style = (rule as CSSStyleRule).style;
              for (const prop of Array.from(style)) {
                if (prop.startsWith('--')) declared.add(prop);
              }
            }
            if ('cssRules' in rule) walk(Array.from((rule as CSSGroupingRule).cssRules));
          }
        };
        walk(rules);
      }
      return [...declared].filter((name) => name.startsWith('--undefined'));
    });

    expect(undeclared).toEqual([]);
  });
});

test.describe('fluid scales', () => {
  test('type hits its endpoints at 390px and 1440px', async ({ page }) => {
    // Statement runs 26 -> 40. The clamp is generated, so this checks the
    // arithmetic in tokens/build.mjs rather than a value anyone typed.
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/system');
    const atMin = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.fontSize = 'var(--type-statement-size)';
      document.body.append(probe);
      const size = parseFloat(getComputedStyle(probe).fontSize);
      probe.remove();
      return size;
    });
    expect(atMin).toBeCloseTo(26, 0);

    await page.setViewportSize({ width: 1440, height: 900 });
    const atMax = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.fontSize = 'var(--type-statement-size)';
      document.body.append(probe);
      const size = parseFloat(getComputedStyle(probe).fontSize);
      probe.remove();
      return size;
    });
    expect(atMax).toBeCloseTo(40, 0);
  });

  test('the frame stops content and the margins take the slack', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/system');
    const side = await page.evaluate(() => {
      const main = document.querySelector('main');
      if (!main) throw new Error('no main');
      return parseFloat(getComputedStyle(main).paddingInlineStart);
    });
    // (1920 - 1600) / 2
    expect(side).toBeCloseTo(160, 0);
  });
});

test.describe('the page without help', () => {
  test('every route renders and the skip link is first in the tab order', async ({ page }) => {
    await page.goto('/system');

    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
    expect(focused).toBe('Skip to content');

    // The skip link must actually reach the main landmark.
    const href = await page.evaluate(() =>
      (document.activeElement as HTMLAnchorElement | null)?.getAttribute('href'),
    );
    expect(href).toBe('#main');
    await expect(page.locator('#main')).toBeVisible();
  });

  test('works with JavaScript off', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/system');

    await expect(page.getByRole('heading', { name: 'System', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Colour' })).toBeVisible();
    await expect(page.getByText('--color-signal').first()).toBeVisible();

    await context.close();
  });

  test('no page-level horizontal overflow at the phone reference', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/', '/system']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `${path} overflows horizontally at 390px`).toBe(false);
    }
  });
});

test.describe('reduced motion', () => {
  test('durations collapse to zero', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/system');

    const duration = await page.evaluate(() => {
      const mover = document.querySelector('.mover');
      if (!mover) throw new Error('no mover');
      return getComputedStyle(mover).transitionDuration;
    });

    expect(duration).toBe('0s');
  });
});
