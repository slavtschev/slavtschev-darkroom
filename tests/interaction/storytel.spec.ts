import { expect, test, type Page } from '@playwright/test';

/**
 * The Storytel case study (design/HANDOFF.md, December 2026): the numbers its
 * acceptance criteria name, its islands, and the page without script.
 */

const PAGE = '/work/storytel';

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

  test('the hero, the job’s head, and the work stage', async ({ page, viewport }) => {
    await page.goto(PAGE);
    const desktop = (viewport?.width ?? 0) >= 1440;

    /* 87.84 by the handoff's clamp, 88 by the site's Title token: within a pixel (decisions.md). */
    expect(
      Math.abs(
        px(await style(page, '[data-section="hero"] h2', 'font-size')) - (desktop ? 87.84 : 36),
      ),
    ).toBeLessThanOrEqual(1);
    if (desktop) expect(await style(page, '[data-section="hero"]', 'padding-top')).toBe('40px');

    expect(px(await style(page, '[data-section="job"]', 'padding-top'))).toBeCloseTo(
      desktop ? 119.52 : 64,
      0,
    );
    const label = '[data-section="job"] h2';
    expect(await style(page, label, 'font-size')).toBe('12px');
    expect(await style(page, label, 'letter-spacing')).toBe('0.96px');
    const x = (await page.locator(label).boundingBox())?.x ?? 0;
    expect(Math.round(x)).toBe(desktop ? 48 : 20);

    expect(
      px(await style(page, '[data-section="job"] [data-part="statement"]', 'font-size')),
    ).toBeCloseTo(desktop ? 40 : 26, 0);

    const stage = await page.locator('[data-stage]').boundingBox();
    expect(Math.round(stage?.width ?? 0)).toBe(desktop ? 864 : 350);
    expect(Math.abs((stage?.height ?? 0) - (desktop ? 644 : 316))).toBeLessThanOrEqual(2);
  });
});

test.describe('the hero track', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 700, 'a pointer is a desktop thing');

  test('pointing at a version reads it out; leaving puts the caption back', async ({ page }) => {
    await page.goto(PAGE);
    const track = page.locator('dm-storytel-track');
    const readout = track.locator('[data-readout]');
    const resting = (await readout.textContent())?.trim();

    await track.locator('.version').nth(3).hover();
    await expect(readout).toHaveText(/^Version 4 · /);
    await page.mouse.move(0, 0);
    await expect(readout).toHaveText(resting ?? '');
  });
});

test.describe('the job', () => {
  test('a tab shows its panel and says its heading', async ({ page }) => {
    await page.goto(PAGE);
    const job = page.locator('dm-storytel-job');
    await job.scrollIntoViewIfNeeded();

    await job.getByRole('button', { name: /Localise/ }).click();
    await expect(job.getByRole('button', { name: /Localise/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(job.getByRole('button', { name: /Adapt/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(job.locator('[data-said]')).toHaveText('One message, many markets.');
    await expect(job.getByRole('heading', { name: 'One message, many markets.' })).toBeVisible();
    await expect(job.getByRole('heading', { name: 'One master, many formats.' })).toBeHidden();
  });
});

test.describe('two sides', () => {
  test('the work zooms out to every market, and back', async ({ page }) => {
    await page.goto(PAGE);
    const work = page.locator('dm-storytel-work');
    await work.scrollIntoViewIfNeeded();
    const count = work.locator('[data-count]');

    await work.getByRole('button', { name: 'All markets' }).click();
    await expect(work.locator('[data-stage]')).toHaveAttribute('data-all', '');
    await expect(count).not.toHaveText('1');
    await expect(work.locator('[data-said]')).not.toBeEmpty();

    await work.getByRole('button', { name: 'One market' }).click();
    await expect(work.locator('[data-stage]')).not.toHaveAttribute('data-all', '');
    await expect(count).toHaveText('1');
  });

  test('the switch and the flips show one side at a time', async ({ page }) => {
    await page.goto(PAGE);
    const sides = page.locator('dm-storytel-sides');
    const work = sides.locator('[data-side="work"]');
    const system = sides.locator('[data-side="system"]');
    await expect(system).toBeHidden();

    await sides.getByRole('button', { name: 'Flip to the system' }).click();
    await expect(system).toBeVisible();
    await expect(work).toBeHidden();
    await expect(sides.locator('[data-to="system"]')).toHaveAttribute('aria-pressed', 'true');
    /* The new side starts under the switch, not wherever the flip left the page. */
    const intro = await sides.locator('[data-intro]').boundingBox();
    expect(intro && intro.y + intro.height).toBeGreaterThan(-8);

    await sides.locator('[data-to="work"]').click();
    await expect(work).toBeVisible();
    await expect(system).toBeHidden();
  });

  test('the whole system shows over the ad, and goes away again', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('[data-to="system"]').click();
    const lens = page.locator('dm-storytel-lens');
    await lens.scrollIntoViewIfNeeded();
    const button = lens.locator('button[data-whole]');
    const frame = lens.locator('.frame');
    const before = await button.textContent();

    await button.click();
    /* The frame carries the same attribute as its state: its drawing must outlive the click. */
    await expect(frame).toHaveAttribute('data-whole', '');
    await expect(frame.locator('.creative')).toBeVisible();
    await expect(frame.locator('.system .s')).not.toHaveCount(0);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(button).not.toHaveText(before ?? '');

    await button.click();
    await expect(frame).not.toHaveAttribute('data-whole', '');
    await expect(frame.locator('.creative')).toBeVisible();
    await expect(button).toHaveText(before ?? '');
  });

  test('the lens finds a part’s question, and all seven bring up the last one', async ({
    page,
  }) => {
    await page.goto(PAGE);
    await page.locator('[data-to="system"]').click();
    const lens = page.locator('dm-storytel-lens');
    await lens.scrollIntoViewIfNeeded();

    const parts = lens.locator('.parts button[data-part]');
    await expect(parts).toHaveCount(7);
    await parts.first().click();
    await expect(parts.first()).toHaveAttribute('aria-pressed', 'true');
    await expect(lens.locator('[data-found-count]')).toHaveText('1');
    await expect(lens.locator('[data-said]')).toContainText('Headline');

    for (const part of await parts.all()) await part.click();
    await expect(lens.locator('[data-found-count]')).toHaveText('7');
    await expect(lens.locator('[data-q="last"]')).toBeVisible();

    await lens.getByRole('button', { name: 'Start over' }).click();
    await expect(lens.locator('[data-found-count]')).toHaveText('0');
    await expect(lens.locator('[data-q="last"]')).toBeHidden();
  });

  test('the honest bit gives the verdict the answers add up to', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('[data-to="system"]').click();
    const honest = page.locator('dm-storytel-honest');
    await honest.scrollIntoViewIfNeeded();
    const shown = honest.locator('[data-verdict][data-on] .big');
    await expect(shown).toHaveText('Automate it.');

    const row = (id: string) => honest.locator(`[data-question="${id}"]`);
    await row('freq').getByRole('button', { name: 'Once' }).click();
    await expect(shown).toHaveText('Do it by hand.');
    await expect(honest.locator('.punch')).toHaveText('I’ll probably automate it anyway.');

    /* A creative decision outranks everything else. */
    await row('creative').getByRole('button', { name: 'Yes' }).click();
    await expect(shown).toHaveText('Keep it human.');
    await expect(honest.locator('[data-said]')).toContainText('Keep it human.');
  });
});

test.describe('with no script at all', () => {
  test.use({ javaScriptEnabled: false });

  test('both sides and every panel are there to read', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.locator('[data-side="system"]')).toBeVisible();
    await expect(page.locator('[data-switch]')).toBeHidden();
    await expect(page.locator('dm-storytel-job [data-panel]:visible')).toHaveCount(3);
    await expect(page.getByText('Which decisions still require a human?')).toBeVisible();
    /* The answers stand as the starting ones, and their verdict shows. */
    await expect(page.locator('dm-storytel-honest [data-verdict][data-on] .big')).toHaveText(
      'Automate it.',
    );
  });
});
