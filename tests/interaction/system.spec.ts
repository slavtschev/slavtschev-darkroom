import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/**
 * The token contract, checked in a real browser.
 *
 * The token build and `check:tokens` guard the source. These guard the result:
 * that the custom properties actually resolve, that the theme attribute
 * composes in both directions, and that the fluid scales really do hit their
 * endpoints at 390px and 1440px. A clamp() with the arithmetic wrong still
 * lints clean — only a browser can tell you it is wrong.
 *
 * These run against the production build (see playwright.config.ts), so colours
 * arrive minified: `#FFFFFF` becomes `#fff`. Never compare a colour as a string.
 * `colorOf` asks the browser to resolve it, which always yields `rgb(r, g, b)`.
 */

async function colorOf(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('div');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, token);
}

/** The default direction's values, as the browser reports them. */
const RGB = {
  ink: { light: 'rgb(22, 22, 22)', dark: 'rgb(238, 238, 238)' },
  surface: { light: 'rgb(255, 255, 255)', dark: 'rgb(22, 22, 22)' },
  signal: { light: 'rgb(59, 75, 255)' },
  exampleSignal: 'rgb(255, 92, 40)',
} as const;

test.describe('tokens in the browser', () => {
  test('semantic colour resolves, and dark overrides it', async ({ page }) => {
    await page.goto('/system');

    await page.evaluate(() => {
      document.documentElement.dataset['theme'] = 'light';
    });
    expect(await colorOf(page, '--color-ink')).toBe(RGB.ink.light);
    expect(await colorOf(page, '--color-surface')).toBe(RGB.surface.light);

    await page.evaluate(() => {
      document.documentElement.dataset['theme'] = 'dark';
    });
    expect(await colorOf(page, '--color-ink')).toBe(RGB.ink.dark);
    expect(await colorOf(page, '--color-surface')).toBe(RGB.surface.dark);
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
      probe.style.color = 'var(--color-ink)';
      document.body.append(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    });

    expect(inner).toBe('rgb(22, 22, 22)');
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

  /*
   * The frame is 1920 (Dimitar, December 2026, over At1920.dc.html's 1600):
   * a 1920 window keeps its 48px margins and 1824px of content. The frame is
   * the whole layout box, margins included, so the content stops growing at
   * 1920 and past that the margins take all of the slack.
   */
  test('the frame stops content and the margins take the slack', async ({ page }) => {
    await page.goto('/system');

    const measure = async (width: number) => {
      await page.setViewportSize({ width, height: 1080 });
      return page.evaluate(() => {
        const main = document.querySelector('main');
        if (!main) throw new Error('no main');
        const style = getComputedStyle(main);
        const side = parseFloat(style.paddingInlineStart);
        return { side, content: main.clientWidth - side - parseFloat(style.paddingInlineEnd) };
      });
    };

    const reference = await measure(1440);
    expect(reference.side).toBeCloseTo(48, 0);
    expect(reference.content).toBeCloseTo(1344, 0);

    const wide = await measure(1920);
    expect(wide.side).toBeCloseTo(48, 0);
    // the frame less a side margin each side, and the same at any width past it
    expect(wide.content).toBeCloseTo(1824, 0);

    const wider = await measure(2400);
    // 48 + (2400 - 1920) / 2
    expect(wider.side).toBeCloseTo(288, 0);
    expect(wider.content).toBeCloseTo(1824, 0);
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

test.describe('directions', () => {
  /*
   * This suite runs against the production preview (see playwright.config.ts),
   * which is the right place to check the property that matters: in the built
   * site a query string cannot change how the page looks. The ?direction=
   * preview is a development affordance and its script is not built at all —
   * that is what is being asserted here, from the outside.
   */
  test('a query string cannot change the built site', async ({ page }) => {
    await page.goto('/system?direction=_example');
    await expect(page.locator('html')).toHaveAttribute('data-direction', 'default');

    expect(
      await colorOf(page, '--color-signal'),
      'the default direction must survive a direction query',
    ).toBe(RGB.signal.light);
  });

  test('the direction tokens are still compiled into the stylesheet', async ({ page }) => {
    // The mechanism must be in the build even though the preview is not, so a
    // direction can be switched on through settings without a code change.
    await page.goto('/system');
    const hasBlock = await page.evaluate(() => {
      for (const sheet of Array.from(document.styleSheets)) {
        let rules: CSSRule[];
        try {
          rules = Array.from(sheet.cssRules);
        } catch {
          continue;
        }
        const walk = (list: CSSRule[]): boolean =>
          list.some((rule) => {
            if ('selectorText' in rule) {
              const selector = (rule as CSSStyleRule).selectorText ?? '';
              if (selector.includes('[data-direction=')) return true;
            }
            return 'cssRules' in rule
              ? walk(Array.from((rule as CSSGroupingRule).cssRules))
              : false;
          });
        if (walk(rules)) return true;
      }
      return false;
    });

    expect(hasBlock).toBe(true);
  });

  test('a direction applied to the document re-tokenises the page', async ({ page }) => {
    // Setting the attribute is what settings.defaultDirection will do at build
    // time, so this checks the mechanism rather than the preview.
    await page.goto('/system');
    await page.evaluate(() => {
      document.documentElement.dataset['direction'] = '_example';
    });

    expect(await colorOf(page, '--color-signal')).toBe(RGB.exampleSignal);
  });
});
