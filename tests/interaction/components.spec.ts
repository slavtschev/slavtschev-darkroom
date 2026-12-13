import { expect, test } from '@playwright/test';

/**
 * Phase 3: the primitives and patterns, exercised on /system, which renders
 * every variant and every empty state.
 *
 * The empty states are the point. A card with no picture and no page is the
 * case that breaks silently — it looks fine and links nowhere — so each one
 * is asserted rather than eyeballed.
 */

test.use({ viewport: { width: 1440, height: 900 } });

test.describe('Text', () => {
  test('every named style is on the page, and each is its own size', async ({ page }) => {
    await page.goto('/system');

    const sizes = await page.evaluate(() => {
      const out: Record<string, string> = {};
      for (const el of document.querySelectorAll('#system-primitive-parts .text[data-variant]')) {
        const name = (el as HTMLElement).dataset['variant'];
        if (name && !(name in out)) out[name] = getComputedStyle(el).fontSize;
      }
      return out;
    });

    for (const name of [
      'display',
      'title',
      'statement',
      'heading',
      'lead',
      'text',
      'read',
      'small',
      'chip',
      'label',
    ]) {
      expect(sizes, `${name} is rendered`).toHaveProperty(name);
    }

    /* Display is the largest thing on the site and Label the smallest. */
    const px = (v: string) => Number.parseFloat(v);
    expect(px(sizes['display']!)).toBeGreaterThan(px(sizes['title']!));
    expect(px(sizes['title']!)).toBeGreaterThan(px(sizes['statement']!));
    expect(px(sizes['statement']!)).toBeGreaterThan(px(sizes['heading']!));
    expect(px(sizes['text']!)).toBeGreaterThan(px(sizes['label']!));
  });

  test('read and text are the same size but not the same leading', async ({ page }) => {
    await page.goto('/system');
    const read = page.locator('.text[data-variant="read"]').first();
    const body = page.locator('#system-primitive-parts .text[data-variant="text"]').first();

    const sizeOf = (l: typeof read) =>
      l.evaluate((el) => {
        const s = getComputedStyle(el);
        return { size: s.fontSize, line: s.lineHeight };
      });

    const a = await sizeOf(read);
    const b = await sizeOf(body);
    expect(a.size).toBe(b.size);
    expect(Number.parseFloat(a.line)).toBeGreaterThan(Number.parseFloat(b.line));
  });
});

test.describe('Media and Slot', () => {
  test('no poster renders a Slot at the same ratio, hidden from a reader', async ({ page }) => {
    await page.goto('/system');
    const empty = page.locator('.media:has(.slot), .slot').first();
    await expect(empty).toBeAttached();

    /* The Slot is scaffolding, not content, so a reader is not told about it. */
    const slot = page.locator('.slot').first();
    await expect(slot).toHaveAttribute('aria-hidden', 'true');
    await expect(slot.locator('.label')).toHaveText(/^\[.+\]$/);
  });

  test('a poster with no clip renders no video at all', async ({ page }) => {
    await page.goto('/system');
    const plain = page.locator('#system-primitive-parts .media').first();
    await expect(plain.locator('video')).toHaveCount(0);
  });
});

test.describe('Card', () => {
  test('with an href it is a link; without one it is not', async ({ page }) => {
    await page.goto('/system');

    const linked = page.locator('a.card').first();
    await expect(linked).toHaveAttribute('href', /\/work\//);

    const unlinked = page.locator('div.card');
    expect(await unlinked.count()).toBeGreaterThan(0);
    await expect(unlinked.first()).not.toHaveAttribute('href', /./);
  });

  test('the empty card shows a Slot and still has its title and line', async ({ page }) => {
    await page.goto('/system');
    const empty = page.locator('div.card').filter({ hasText: 'Case study four' }).first();
    await expect(empty.locator('.slot')).toHaveCount(1);
    await expect(empty.locator('.title')).toHaveText(/Case study four/);
  });

  test('pointing at a card raises its mark without moving the title', async ({ page }) => {
    await page.goto('/system');
    const card = page.locator('a.card').first();
    const title = card.locator('.title');

    await card.scrollIntoViewIfNeeded();
    const before = await title.boundingBox();
    const mark = card.locator('.square').first();
    await expect(mark).toHaveCSS('opacity', '0');

    await card.hover();
    await expect(mark).not.toHaveCSS('opacity', '0');

    const after = await title.boundingBox();
    expect(after?.x).toBeCloseTo(before?.x ?? 0, 1);
    expect(after?.y).toBeCloseTo(before?.y ?? 0, 1);
  });

  test('the text variant has no cover and puts its reading time last', async ({ page }) => {
    await page.goto('/system');
    const note = page.locator('.card[data-variant="text"]').first();
    await expect(note.locator('.media, .slot')).toHaveCount(0);

    const order = await note.evaluate((el) =>
      [...el.querySelectorAll('.title, .line, .meta')].map((n) =>
        ['title', 'line', 'meta'].find((c) => n.classList.contains(c)),
      ),
    );
    expect(order).toEqual(['title', 'line', 'meta']);
  });
});

test.describe('Row', () => {
  test('a row with no index keeps the column, so the list lines up', async ({ page }) => {
    await page.goto('/system');
    const rows = page.locator('#system-patterns .row');

    const titleLefts = await rows.evaluateAll((els) =>
      els.map((el) => el.querySelector('.title')!.getBoundingClientRect().left),
    );
    expect(new Set(titleLefts.map((n) => Math.round(n))).size).toBe(1);
  });

  test('hovering trades the number for the square and moves the arrow', async ({ page }) => {
    await page.goto('/system');
    const row = page.locator('a.row').first();
    const number = row.locator('.number');
    const arrow = row.locator('.arrow');

    await expect(number).toHaveCSS('opacity', '1');
    const resting = await arrow.boundingBox();

    await row.hover();
    await expect(number).toHaveCSS('opacity', '0');
    await expect(row.locator('.square')).not.toHaveCSS('opacity', '0');

    const moved = await arrow.boundingBox();
    expect((moved?.x ?? 0) - (resting?.x ?? 0)).toBeGreaterThan(0);
  });

  test('a row with no href has no arrow and does not answer a pointer', async ({ page }) => {
    await page.goto('/system');
    const plain = page.locator('#system-patterns div.row').first();
    await expect(plain.locator('.arrow')).toHaveCount(0);

    await plain.hover();
    await expect(plain.locator('.number')).toHaveCSS('opacity', '1');
  });
});

test.describe('Chip and Meta', () => {
  test('the selected chip says so, not only by its fill', async ({ page }) => {
    await page.goto('/system');
    const selected = page.locator('.chip[data-selected]').first();
    await expect(selected).toHaveAttribute('aria-current', 'true');
  });

  test('an empty Meta renders nothing at all', async ({ page }) => {
    await page.goto('/system');
    const empties = await page.locator('.meta:empty').count();
    expect(empties).toBe(0);
  });

  test('a named Meta announces its names without showing them', async ({ page }) => {
    await page.goto('/system');
    const named = page.locator('#system-patterns .meta:has(.visually-hidden)').first();
    await expect(named).toContainText('Campaign');

    const hidden = named.locator('.visually-hidden').first();
    await expect(hidden).toHaveText(/Client/);

    /* Clipped to a single pixel, not moved off-screen. */
    const box = await hidden.boundingBox();
    expect(box?.width ?? 99).toBeLessThanOrEqual(1);
    expect(box?.height ?? 99).toBeLessThanOrEqual(1);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every card, row and chip still renders and still links', async ({ page }) => {
    await page.goto('/system');

    expect(await page.locator('a.card').count()).toBeGreaterThan(0);
    expect(await page.locator('a.row').count()).toBeGreaterThan(0);
    await expect(page.locator('.chip[data-selected]').first()).toHaveAttribute(
      'aria-current',
      'true',
    );

    /* The marks are drawn, not injected: they are there with nothing running. */
    expect(await page.locator('.card .square').count()).toBeGreaterThan(0);
    await expect(page.locator('#system-patterns .slot').first()).toBeAttached();
  });
});
