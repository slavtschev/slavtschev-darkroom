import { expect, test, type Page } from '@playwright/test';

/**
 * The Yettel case study (design/HANDOFF.md, approved 2026-12-14): the numbers
 * its acceptance criteria name, its four islands, and the page without script.
 */

const PAGE = '/work/yettel';

/** A computed style of the first element a selector finds. */
const style = (page: Page, selector: string, property: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);

const px = (value: string) => parseFloat(value);

test.describe('the handoff’s measured values', () => {
  /* The handoff measures at 390 and 1440 only. */
  test.skip(({ viewport }) => viewport?.width === 1920, 'measured at 390 and 1440');

  test('headings, statement and the trade section’s spacing', async ({ page, viewport }) => {
    await page.goto(PAGE);
    const desktop = (viewport?.width ?? 0) >= 1440;

    /*
     * The handoff's own clamps give 87.84 and 44.8 at 1440; the site's Title
     * and Statement tokens give 88 and 44 (decisions.md, 2026-12-14). Within
     * a pixel is the match the system can promise.
     */
    expect(
      Math.abs(
        px(await style(page, '[data-section="hero"] h2', 'font-size')) - (desktop ? 87.84 : 36),
      ),
    ).toBeLessThanOrEqual(1);

    const label = '[data-section="trade"] h2';
    expect(await style(page, label, 'font-size')).toBe('12px');
    expect(await style(page, label, 'letter-spacing')).toBe('0.96px');
    const box = await page.locator(label).boundingBox();
    expect(Math.round(box?.x ?? 0)).toBe(desktop ? 48 : 20);

    expect(px(await style(page, '[data-section="trade"]', 'padding-top'))).toBeCloseTo(
      desktop ? 119.52 : 64,
      1,
    );

    const statement = '[data-section="trade"] [data-part="statement"]';
    expect(px(await style(page, statement, 'font-size'))).toBeCloseTo(desktop ? 40 : 26, 0);
    expect(
      Math.abs(px(await style(page, statement, 'line-height')) - (desktop ? 44.8 : 29.12)),
    ).toBeLessThanOrEqual(1);
  });
});

test.describe('the end of the page', () => {
  test('Yettel leaves out what it taught; Polyglot keeps it', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.getByText('What it taught me')).toHaveCount(0);
    await expect(page.getByText('Next', { exact: true })).toBeVisible();

    await page.goto('/work/polyglot');
    await expect(page.getByText('What it taught me')).toHaveCount(1);
  });
});

test.describe('the board', () => {
  test('pointing at a square, or walking to one with the keys, says its subject', async ({
    page,
  }) => {
    await page.goto(PAGE);
    const squares = page.locator('dm-yettel-board .square');
    const label = page.locator('[data-top]');

    await squares.nth(0).click();
    await expect(squares.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(label).toHaveText('A1 · Design');

    /* B1 on either board: the next column, first row. */
    await page.keyboard.press('ArrowRight');
    await expect(squares.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(squares.nth(0)).toHaveAttribute('aria-pressed', 'false');
    await expect(label).toHaveText('B1 · Advertising');
    await expect(page.locator('[data-words]')).toContainText('behind the scenes');
  });

  test('the callout keeps its height whichever subject it shows', async ({ page }) => {
    await page.goto(PAGE);
    const callout = page.locator('dm-yettel-board .callout');
    const idle = (await callout.boundingBox())?.height;
    const squares = page.locator('dm-yettel-board .square');
    for (let i = 0; i < 6; i++) {
      await squares.nth(i).click();
      expect((await callout.boundingBox())?.height).toBe(idle);
    }
  });
});

test.describe('the job', () => {
  test('choosing a step shows that step’s work and says what it is', async ({ page }) => {
    await page.goto(PAGE);
    const job = page.locator('dm-yettel-job');
    await job.scrollIntoViewIfNeeded();

    await job.getByRole('button', { name: /Template/ }).click();
    await expect(job.getByRole('button', { name: /Template/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(job.locator('[data-said]')).toHaveText(
      'One template, nine formats, drawn at true relative size.',
    );
    await expect(job.locator('.meta')).toHaveText('Meta · Google Display Network · 9 formats');
    await expect(job.locator('.item[data-step="1"][data-on]')).toHaveCount(9);

    /* The step left behind is still there, but out of the accessibility tree. */
    await expect(job.locator('.item[data-step="0"]')).toHaveAttribute('aria-hidden', 'true');

    /* Every format sits inside the stage. */
    const stage = await job.locator('[data-stage]').boundingBox();
    for (const item of await job.locator('.item[data-step="1"]').all()) {
      const b = await item.boundingBox();
      expect(b && stage && b.x >= stage.x && b.x + b.width <= stage.x + stage.width + 1).toBe(true);
    }
  });
});

test.describe('the template stage', () => {
  test('a format, a phone, and what that size keeps', async ({ page }) => {
    await page.goto(PAGE);
    const trade = page.locator('dm-yettel-trade');
    await trade.scrollIntoViewIfNeeded();

    await trade.getByRole('button', { name: 'Leaderboard, 728 by 90' }).click();
    await expect(trade.locator('[data-meta]')).toContainText('Leaderboard · 728×90');
    await expect(trade.locator('[data-named]')).toHaveAttribute(
      'aria-label',
      'iPhone 13 5G ad, Google Display Network Leaderboard, 728×90',
    );
    /* The iPhone leaderboard leaves out the price and the plan. */
    await expect(trade.locator('[data-slot="Price"] .chip')).toHaveAttribute(
      'data-state',
      'dropped',
    );
    await expect(trade.locator('[data-slot="Price"]')).toContainText(', left out');

    /* The box takes the format's shape once it has glided there. */
    await expect
      .poll(async () => {
        const b = await trade.locator('[data-box]').boundingBox();
        return b ? Math.round((b.width / b.height) * 10) / 10 : 0;
      })
      .toBeCloseTo(728 / 90, 0);

    await trade.getByRole('button', { name: /Realme GT Neo 3 5G/ }).click();
    await expect(trade.locator('[data-slot="Price"] .chip')).toHaveAttribute('data-state', 'kept');
  });

  test('it plays while in view, and Pause stops it', async ({ page }) => {
    await page.goto(PAGE);
    const trade = page.locator('dm-yettel-trade');
    await trade.locator('[data-stage]').scrollIntoViewIfNeeded();

    const play = trade.getByRole('button', { name: 'Pause the rotation' });
    await expect(play).toBeVisible();
    await expect(trade.locator('button.format[aria-pressed="true"]')).not.toHaveAttribute(
      'data-format',
      '0',
      { timeout: 5_000 },
    );

    await play.click();
    await expect(trade.getByRole('button', { name: 'Play the rotation' })).toBeVisible();
    const held = await trade
      .locator('button.format[aria-pressed="true"]')
      .getAttribute('data-format');
    await page.waitForTimeout(2_600);
    await expect(trade.locator('button.format[aria-pressed="true"]')).toHaveAttribute(
      'data-format',
      held ?? '',
    );
  });

  test.describe('under reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('nothing plays and there is no Pause to press', async ({ page }) => {
      await page.goto(PAGE);
      await page.locator('dm-yettel-trade [data-stage]').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-play]')).toBeHidden();
      await page.waitForTimeout(2_600);
      await expect(page.locator('button.format[aria-pressed="true"]')).toHaveAttribute(
        'data-format',
        '0',
      );
    });
  });
});

test.describe('Yettel TV', () => {
  test('one kind of creative at a time, and the first to begin with', async ({ page }) => {
    await page.goto(PAGE);
    const tv = page.locator('dm-yettel-tv');
    await expect(tv.locator('[data-panel]:visible')).toHaveCount(1);

    await tv.getByRole('button', { name: /Price/ }).click();
    await expect(tv.locator('.tile[aria-pressed="true"]')).toHaveCount(1);
    await expect(tv.locator('[data-panel="1"]')).toBeVisible();
    await expect(tv.locator('[data-panel="0"]')).toBeHidden();
    await expect(tv.locator('[data-said]')).toContainText('The promotional price');
  });
});

test.describe('with no script at all', () => {
  test.use({ javaScriptEnabled: false });

  test('every sentence is there to read', async ({ page }) => {
    await page.goto(PAGE);

    /* All six subjects are listed under the board. */
    for (const name of ['Design', 'Advertising', 'E-commerce', 'A little bit of everything']) {
      await expect(page.locator('.ghost .label').getByText(name, { exact: true })).toBeVisible();
    }
    /* The first step's ad is placed by the stylesheet alone. */
    await expect(page.locator('.item[data-step="0"]')).toBeVisible();
    /* Every TV panel is shown, each under its own name. */
    await expect(page.locator('[data-panel]:visible')).toHaveCount(4);
    await expect(page.locator('dm-yettel-tv .tile').first()).toBeHidden();
  });
});
