import { test, expect, type Page } from '@playwright/test';

/**
 * The chrome, checked in a real browser.
 *
 * What matters here is not that the header looks right — the visual baselines
 * cover that — but that it keeps its promises: the mark means the page you are
 * on and nothing else, the name switches with no script, the phone menu works
 * with no script, and nothing the reader needs depends on JavaScript arriving.
 *
 * These run against the production build (see playwright.config.ts).
 */

const ROUTES = ['/', '/pieces', '/info', '/notes', '/system'] as const;

test.describe('every route has the shell', () => {
  for (const route of ROUTES) {
    test(`${route} renders header, main and footer`, async ({ page }) => {
      await page.goto(route);

      /* Scoped: a section inside the page may have a <header> of its own. */
      await expect(page.locator('body > header')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);
      await expect(page.locator('body > div > footer')).toHaveCount(1);

      await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveCount(1);

      /*
       * Both navigations are in the markup at every width; CSS picks one. The
       * phone menu's copy is inside a closed <details>, so it is out of the
       * accessibility tree until it is opened — which is the point of using a
       * disclosure rather than a dialog we would have to hide ourselves.
       */
      await expect(page.locator('nav[aria-label="Main"]')).toHaveCount(2);
    });
  }
});

test.describe('the mark means the page you are on', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('exactly one nav link is current, and it is the right one', async ({ page }) => {
    await page.goto('/pieces');

    const row = page.getByRole('navigation', { name: 'Main' }).first();
    const current = row.locator('[aria-current]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText('Pieces');
    await expect(current).toHaveAttribute('aria-current', 'page');
  });

  test('a page under no section marks nothing', async ({ page }) => {
    await page.goto('/system');

    const row = page.getByRole('navigation', { name: 'Main' }).first();
    await expect(row.locator('[aria-current]')).toHaveCount(0);
  });

  test('a page below a section marks it, but keeps it a link', async ({ page }) => {
    /*
     * /notes is Work's, one level down. There is no case-study route until
     * phase 4, so this is the one deep page there is to check — and it is the
     * behaviour that matters: `page` would claim to *be* the section.
     */
    await page.goto('/notes');

    const current = page
      .getByRole('navigation', { name: 'Main' })
      .first()
      .locator('[aria-current]');
    await expect(current).toHaveText('Work');
    await expect(current).toHaveAttribute('aria-current', 'true');
    await expect(current).toHaveAttribute('href', '/');
  });

  test('the square is filled only for the current page', async ({ page }) => {
    await page.goto('/info');

    const squares = page.getByRole('navigation', { name: 'Main' }).first().locator('.square');
    await expect(squares).toHaveCount(3);

    const states = await squares.evaluateAll((nodes) =>
      nodes.map((node) => getComputedStyle(node).opacity),
    );
    /* One present, the rest drawn but not shown. */
    expect(states.filter((o) => o === '1')).toHaveLength(1);
    expect(states.filter((o) => o === '0')).toHaveLength(2);
  });
});

test.describe('the name switches without a script', () => {
  test.use({ javaScriptEnabled: false });

  test('both scripts are drawn, and one number swaps them', async ({ page }) => {
    await page.goto('/');

    const lockup = page.locator('header .lockup').first();
    await expect(lockup).toHaveCount(1);

    /* Д, plus a Latin and a Cyrillic path for each of the seven pairs. */
    await expect(lockup.locator('path')).toHaveCount(15);

    const latin = lockup.locator('path.latin').first();
    const cyrillic = lockup.locator('path.cyrillic').first();

    await expect(latin).toHaveCSS('opacity', '1');
    await expect(cyrillic).toHaveCSS('opacity', '0');

    /* What the header's :hover does, done here directly: one property. */
    await lockup.evaluate((el) => el.style.setProperty('--lockup-on', '1'));

    await expect(latin).toHaveCSS('opacity', '0');
    await expect(cyrillic).toHaveCSS('opacity', '1');
  });
});

test.describe('the name, pointed at and followed', () => {
  test.skip(({ viewport }) => viewport?.width === 390, 'A mouse gesture.');

  const lit = (page: Page) =>
    page
      .locator('header > .home .cyrillic')
      .last()
      .evaluate((el) => Number(getComputedStyle(el).opacity));

  test('a pointer passing over it changes nothing; one that stays turns it', async ({ page }) => {
    await page.goto('/info');
    const name = (await page.locator('header > .home').boundingBox())!;
    const y = name.y + name.height / 2;
    await page.mouse.move(600, 400);
    await page.mouse.move(name.x + 20, y);
    await page.mouse.move(600, 400);
    await page.waitForTimeout(400);
    expect(await lit(page)).toBe(0);

    await page.mouse.move(name.x + 20, y);
    await expect.poll(() => lit(page)).toBe(1);
  });

  test('followed, the next page opens with it as it was, and nothing replays', async ({ page }) => {
    await page.goto('/info');
    const name = (await page.locator('header > .home').boundingBox())!;
    const [x, y] = [name.x + 20, name.y + name.height / 2];
    await page.mouse.move(600, 400);
    await page.mouse.move(x, y);
    await expect.poll(() => lit(page)).toBe(1);

    await page.mouse.click(x, y);
    await page.waitForURL((url) => url.pathname === '/');
    /* From the first moment, and through everything the pointer does on the name. */
    expect(await lit(page)).toBe(1);
    await page.mouse.move(x + 4, y);
    await page.waitForTimeout(300);
    expect(await lit(page)).toBe(1);

    /* It turns back once, when the pointer leaves, and answers it again after. */
    await page.mouse.move(600, 400);
    await expect.poll(() => lit(page)).toBe(0);
    await page.mouse.move(x, y);
    await expect.poll(() => lit(page)).toBe(1);
  });
});

test.describe('the phone menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('replaces the row of links below the small breakpoint', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('header .nav')).toBeHidden();
    await expect(page.locator('header summary')).toBeVisible();
  });

  test('opens, traps, and gives focus back on Escape', async ({ page }) => {
    await page.goto('/');

    const summary = page.locator('summary');
    await summary.click();

    const panel = page.locator('.panel');
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAttribute('aria-modal', 'true');
    await expect(panel).toHaveAttribute('role', 'dialog');

    /* The page behind it cannot be scrolled or reached. */
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    expect(await page.locator('header .nav').evaluate((el: HTMLElement) => el.inert)).toBe(true);

    await page.keyboard.press('Escape');

    await expect(panel).toBeHidden();
    await expect(summary).toBeFocused();
    expect(await page.locator('header .nav').evaluate((el: HTMLElement) => el.inert)).toBe(false);
    expect(await page.locator('html').evaluate((el) => el.style.overflow)).toBe('');
  });

  test('the button that opens it is the one that closes it', async ({ page }) => {
    await page.goto('/');
    await page.locator('summary').click();

    /*
     * The panel covers the viewport. If the button were not lifted over it,
     * there would be no way to close the menu by pointer at all.
     */
    const summaryZ = await page.locator('summary').evaluate((el) => getComputedStyle(el).zIndex);
    const panelZ = await page.locator('.panel').evaluate((el) => getComputedStyle(el).zIndex);
    expect(Number(summaryZ)).toBeGreaterThan(Number(panelZ));

    await page.locator('summary').click();
    await expect(page.locator('.panel')).toBeHidden();
  });
});

test.describe('the phone menu without a script', () => {
  test.use({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });

  test('still opens, and every link is reachable', async ({ page }) => {
    await page.goto('/');

    const panel = page.locator('.panel');
    await expect(panel).toBeHidden();

    await page.locator('summary').click();
    await expect(panel).toBeVisible();

    const links = panel.getByRole('navigation', { name: 'Main' }).getByRole('link');
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveAttribute('href', '/');
    await expect(links.nth(1)).toHaveAttribute('href', '/pieces');
    await expect(links.nth(2)).toHaveAttribute('href', '/info');

    /* Closing works too: it is a disclosure, not a dialog we failed to build. */
    await page.locator('summary').click();
    await expect(panel).toBeHidden();
  });
});

test.describe('the footer', () => {
  test('the address is a mailto, and every profile link leaves properly', async ({ page }) => {
    await page.goto('/');

    const email = page.locator('footer a[href^="mailto:"]');
    await expect(email).toHaveCount(1);

    const external = page.getByRole('navigation', { name: 'Elsewhere' }).locator('a[target]');
    const count = await external.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i += 1) {
      await expect(external.nth(i)).toHaveAttribute('rel', 'noreferrer');
    }
  });

  test('the clock fills in, and says only the place without a script', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('dm-clock')).toHaveText(/^Sofia, \d{2}:\d{2}$/);
  });
});

test.describe('the footer without a script', () => {
  test.use({ javaScriptEnabled: false });

  test('says the place, with no stale time beside it', async ({ page }) => {
    await page.goto('/');
    /*
     * The site is built once and served for months, so a time baked into the
     * HTML would be wrong. The place alone is never wrong.
     */
    await expect(page.locator('dm-clock')).toHaveText('Sofia');
  });
});

test.describe('reveals', () => {
  test.use({ javaScriptEnabled: false });

  test('nothing is hidden when the script never arrives', async ({ page }) => {
    await page.goto('/');

    const blocks = page.locator('[data-rv]');
    const count = await blocks.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i += 1) {
      await expect(blocks.nth(i)).toHaveCSS('opacity', '1');
      /* The attribute stays empty: only the script ever sets `pre`. */
      await expect(blocks.nth(i)).toHaveAttribute('data-rv', '');
    }
  });
});

test.describe('the keyboard', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('skip link, then the name, then the nav, in that order', async ({ page }) => {
    await page.goto('/');

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('header > a.home')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('header .nav a').first()).toBeFocused();
  });

  test('the skip link reaches main, and main exists to be reached', async ({ page }) => {
    await page.goto('/');

    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toHaveAttribute('href', '#main');
    await expect(page.locator('#main')).toHaveCount(1);
  });
});
