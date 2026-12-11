import { expect, test } from '@playwright/test';

/**
 * Phase 4: the content rules that are derived rather than typed.
 *
 * Each of these is one of the canvas's own content rules, and each is here
 * because the failure mode is silent: a number that no longer matches the
 * order, a Next that stops wrapping, a reading time that was right once. None
 * of them would throw. They would just quietly be wrong.
 *
 * /system renders the real seeded entries through the real adapters, so this
 * exercises the whole chain — schema, adapter, component — not a fixture.
 */

test.use({ viewport: { width: 1440, height: 900 } });

const CONTENT = '#system-content';

test.describe('numbers are positions', () => {
  test('case-study rows are numbered 01, 02, 03 in order', async ({ page }) => {
    await page.goto('/system');

    const numbers = await page
      .locator(`${CONTENT} .specimen`)
      .filter({ hasText: 'Case studies' })
      .locator('.row .number')
      .allTextContents();

    expect(numbers).toEqual(['01', '02', '03']);
  });

  test('the number and the title agree, row by row', async ({ page }) => {
    await page.goto('/system');

    const rows = page
      .locator(`${CONTENT} .specimen`)
      .filter({ hasText: 'Case studies' })
      .locator('.row');

    const pairs = await rows.evaluateAll((els) =>
      els.map((el) => ({
        number: el.querySelector('.number')?.textContent?.trim() ?? '',
        title: el.querySelector('.title')?.textContent?.trim() ?? '',
      })),
    );

    expect(pairs).toEqual([
      { number: '01', title: '[Case study one]' },
      { number: '02', title: '[Case study two]' },
      { number: '03', title: '[Case study three]' },
    ]);
  });
});

test.describe('next is the following case study', () => {
  test('after the first comes the second', async ({ page }) => {
    await page.goto('/system');
    const specimen = page.locator(`${CONTENT} .specimen`).filter({ hasText: 'Next' });
    const first = specimen.locator('.case').first();

    await expect(first.locator('.caption')).toHaveText(/after \[Case study one\]/i);
    await expect(first.locator('.title')).toHaveText('[Case study two]');
  });

  test('after the last comes the first — it wraps', async ({ page }) => {
    await page.goto('/system');
    const specimen = page.locator(`${CONTENT} .specimen`).filter({ hasText: 'Next' });
    const wrap = specimen.locator('.case').nth(1);

    await expect(wrap.locator('.caption')).toHaveText(/wraps/i);
    await expect(wrap.locator('.title')).toHaveText('[Case study one]');
  });
});

test.describe('notes', () => {
  test('are newest first', async ({ page }) => {
    await page.goto('/system');

    /*
     * By slug, not by title. The order is what is under test, and a slug is
     * the one part of an entry that is promised to stay put (§4) — titles are
     * copy, and this asserted two placeholder ones until Dimitar's first real
     * note replaced one of them.
     */
    const links = await page
      .locator(`${CONTENT} .specimen`)
      .filter({ hasText: 'Newest first' })
      .locator('a.row')
      .evaluateAll((rows) => rows.map((row) => row.getAttribute('href')));

    /* note-two is dated 2026-11-28, note-one 2026-10-14. */
    expect(links).toEqual(['/notes/note-two', '/notes/note-one']);
  });

  test('a card shows a reading time, a row shows the year', async ({ page }) => {
    await page.goto('/system');
    const specimen = page.locator(`${CONTENT} .specimen`).filter({ hasText: 'Newest first' });

    await expect(specimen.locator('.card[data-variant="text"] .meta').first()).toHaveText(
      /\d+ min/,
    );
    await expect(specimen.locator('.row .meta').first()).toHaveText(/^\d{4}$/);
  });
});

test.describe('pieces', () => {
  test('a piece card is the client, then type and year', async ({ page }) => {
    await page.goto('/system');
    const card = page
      .locator(`${CONTENT} .specimen`)
      .filter({ hasText: 'Client, type and year' })
      .locator('.card')
      .first();

    await expect(card.locator('.title')).toHaveText(/^\[Client/);

    const meta = await card.locator('.meta .item').allTextContents();
    expect(meta).toHaveLength(2);
    expect(meta[1]).toMatch(/^\[\d{4}\]$/);
  });

  /*
   * This used to assert the opposite — that a board of pieces is not a grid
   * of identical boxes, each card keeping the shape of the piece in it.
   * Dimitar asked for the grid: mixed ratios read as an accident rather than
   * a decision, and the piece in its own proportions is what opening it is
   * for. The square is card.ratio-piece.
   */
  test('every piece card is the same square', async ({ page }) => {
    await page.goto('/system');
    const ratios = await page
      .locator(`${CONTENT} .specimen`)
      .filter({ hasText: 'Client, type and year' })
      .locator('.media')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).aspectRatio));

    expect(ratios.length).toBeGreaterThan(0);
    expect(new Set(ratios).size).toBe(1);
    expect(ratios[0]).toBe('1 / 1');
  });
});

test.describe('every link an adapter builds goes somewhere', () => {
  test('case study, note and piece hrefs match their routes', async ({ page }) => {
    await page.goto('/system');

    const hrefs = await page
      .locator(`${CONTENT} a[href]`)
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));

    expect(hrefs.length).toBeGreaterThan(5);
    for (const href of hrefs) {
      expect(href, `${href} is a route this site has`).toMatch(
        /^\/(work|notes|pieces)\/[a-z0-9]+(?:-[a-z0-9]+)*$/,
      );
    }
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the content section is fully rendered at build time', async ({ page }) => {
    await page.goto('/system');

    await expect(page.locator(`${CONTENT} .row .number`).first()).toHaveText('01');
    expect(await page.locator(`${CONTENT} .card`).count()).toBeGreaterThan(5);
  });
});
