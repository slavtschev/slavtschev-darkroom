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
      { number: '01', title: 'Storytel' },
      { number: '02', title: 'Polyglot' },
      { number: '03', title: 'Yettel' },
    ]);
  });
});

test.describe('next is the following case study', () => {
  test('after the first comes the second', async ({ page }) => {
    await page.goto('/system');
    const specimen = page.locator(`${CONTENT} .specimen`).filter({ hasText: 'Next' });
    const first = specimen.locator('.case').first();

    await expect(first.locator('.caption')).toHaveText(/after Storytel/i);
    await expect(first.locator('.title')).toHaveText('Polyglot');
  });

  test('after the last comes the first — it wraps', async ({ page }) => {
    await page.goto('/system');
    const specimen = page.locator(`${CONTENT} .specimen`).filter({ hasText: 'Next' });
    const wrap = specimen.locator('.case').nth(1);

    await expect(wrap.locator('.caption')).toHaveText(/wraps/i);
    await expect(wrap.locator('.title')).toHaveText('Storytel');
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

    /* The delegation note is dated 2026-12-10, the plugin note 2026-11-28. */
    expect(links).toEqual(['/notes/what-i-delegate-to-ai', '/notes/after-effects-plugin']);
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
  test('a piece card is client, type and year, then its name and line', async ({ page }) => {
    await page.goto('/system');
    const card = page
      .locator(`${CONTENT} .specimen`)
      .filter({ hasText: 'Client, type and year' })
      .locator('.card')
      .first();

    const meta = await card.locator('.kicker .meta .item').allTextContents();
    expect(meta).toHaveLength(3);
    expect(meta[0]).toMatch(/^\[Client/);
    expect(meta[2]).toMatch(/^\[\d{4}\]$/);
    await expect(card.locator('.title')).toHaveText(/^\[Piece/);
    await expect(card.locator('.line')).toHaveText(/\S/);

    /* Read, not announced: the name is Text, not Statement (the canvas's board). */
    const sizes = await card.evaluate((el) => {
      const title = el.querySelector('.title');
      const line = el.querySelector('.line');
      return [title, line].map((node) => (node ? getComputedStyle(node).fontSize : ''));
    });
    expect(sizes[0]).toBe(sizes[1]);
  });

  /*
   * Every piece card has the same cover, 4:3 as the canvas's board draws it
   * (card.ratio-piece). It was square before that, and before that each card
   * kept its piece's own shape. A piece of another shape is placed inside the
   * cover on the hatch, not cropped to it.
   */
  test('every piece card has the same 4:3 cover', async ({ page }) => {
    await page.goto('/system');
    const ratios = await page
      .locator(`${CONTENT} .specimen`)
      .filter({ hasText: 'Client, type and year' })
      .locator('.media')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).aspectRatio));

    expect(ratios.length).toBeGreaterThan(0);
    expect(new Set(ratios).size).toBe(1);
    expect(ratios[0]).toBe('4 / 3');
  });

  test('a piece that is not 4:3 sits on the hatch, a tall one on a mat', async ({ page }) => {
    await page.goto('/pieces');
    const covers = await page.locator('[data-board] .media').evaluateAll((els) =>
      els.map((el) => ({
        ground: el.getAttribute('data-ground'),
        fit: el.getAttribute('data-fit'),
        mat: el.hasAttribute('data-mat'),
        image: getComputedStyle(el).backgroundImage,
      })),
    );

    expect(covers.length).toBeGreaterThan(0);
    for (const cover of covers) {
      expect(cover.ground).toBe('hatch');
      expect(cover.image).toContain('repeating-linear-gradient');
    }
    /* The seeds have wide, square and tall pieces: some letterboxed, some matted. */
    expect(covers.some((cover) => cover.fit === 'contain' && !cover.mat)).toBe(true);
    expect(covers.some((cover) => cover.mat)).toBe(true);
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

test.describe('the Home grid', () => {
  /*
   * Dimitar, December 2026: the words on every case card are one size,
   * whatever the card's size. The cards differ by width, never by type.
   */
  test('every case card sets its name and line at one size', async ({ page }) => {
    await page.goto('/');
    const sizes = await page.locator('.grid[data-arrangement="cases"] .card').evaluateAll((cards) =>
      cards.map((card) => {
        const title = card.querySelector('.title');
        const line = card.querySelector('.line');
        return {
          title: title ? getComputedStyle(title).fontSize : '',
          line: line ? getComputedStyle(line).fontSize : '',
        };
      }),
    );

    expect(sizes.length).toBeGreaterThan(1);
    expect(new Set(sizes.map((size) => size.title)).size).toBe(1);
    expect(new Set(sizes.map((size) => size.line)).size).toBe(1);
  });

  test('from 1200 a small card is 72.5% of its column', async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'One column on a phone.');
    await page.goto('/');
    const widths = await page
      .locator('.grid[data-arrangement="cases"] > .cell')
      .evaluateAll((cells) =>
        cells.map((cell) => ({
          size: cell.getAttribute('data-size'),
          width: cell.getBoundingClientRect().width,
        })),
      );
    const large = widths.find((cell) => cell.size === 'large');
    const small = widths.find((cell) => cell.size === 'small');
    expect(large && small).toBeTruthy();
    expect(small!.width / large!.width).toBeCloseTo(0.725, 2);
  });
});
