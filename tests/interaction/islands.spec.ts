import { expect, test } from '@playwright/test';

/**
 * The islands, by the measure CLAUDE.md §11 sets for phase 6: each works with
 * keyboard, touch, mouse and reduced motion, and the static fallback is
 * correct.
 *
 * The last of those matters most, so it is tested first and for every island:
 * what a visitor without script gets is the whole site, not a degraded one.
 */

test.describe('with no script at all', () => {
  test.use({ javaScriptEnabled: false });

  test('the hero shows a real drawn line and a real snapped one', async ({ page }) => {
    await page.goto('/');

    const hand = page.locator('[data-ink="hand"]');
    const system = page.locator('[data-ink="system"]');
    /* Paths, not placeholders: both are worked out at build time. */
    expect((await hand.getAttribute('d'))?.length ?? 0).toBeGreaterThan(100);
    expect((await system.getAttribute('d'))?.length ?? 0).toBeGreaterThan(20);

    /* The pen explains a gesture that is not available, so it is not shown. */
    await expect(page.locator('dm-hero-pad [data-cursor]')).toHaveCSS('opacity', '0');
  });

  test('the found words are already in ink', async ({ page }) => {
    await page.goto('/info');

    const found = page.locator('.part[data-found]');
    expect(await found.count()).toBeGreaterThan(0);
    await expect(found.first()).toHaveCSS('color', 'rgb(22, 22, 22)');
  });

  test('the three squares are at rest, overlapping, and the statement is ink', async ({ page }) => {
    await page.goto('/info');

    await expect(page.locator('[data-square]')).toHaveCount(3);
    /* Three pairs and the middle. */
    await expect(page.locator('[data-pair][data-on], [data-middle][data-on]')).toHaveCount(4);
    await expect(page.locator('.statement')).toHaveCSS('color', 'rgb(22, 22, 22)');
  });

  test('a piece shows every slide, and the stepper is not offered', async ({ page }) => {
    await page.goto('/pieces/piece-one');

    const slides = page.locator('[data-slide]');
    expect(await slides.count()).toBeGreaterThan(1);
    for (const slide of await slides.all()) {
      await expect(slide).toHaveCSS('visibility', 'visible');
    }
    await expect(page.locator('[data-step]')).toBeHidden();

    /*
     * One way out, and it is a link: with no script there is no dialog to
     * close, only the board to go back to.
     */
    const close = page.locator('[data-close]');
    await expect(close).toHaveCount(1);
    await expect(close).toBeVisible();
    await expect(close).toHaveAttribute('href', '/pieces');

    /* The strip is links to the slides, which are all already on the page. */
    const thumbs = page.locator('[data-thumb]');
    expect(await thumbs.count()).toBe(await slides.count());
    const first = await thumbs.first().getAttribute('href');
    await expect(page.locator(`${first}`)).toHaveAttribute('data-slide', '');
  });

  test('the filters are links to pages that exist', async ({ page }) => {
    await page.goto('/pieces');
    expect(await page.locator('[data-board] .cell').count()).toBe(6);

    await page.locator('[data-filters] a', { hasText: 'Identity' }).first().click();
    await expect(page).toHaveURL(/\/pieces\/type\/identity$/);
    expect(await page.locator('[data-board] .cell').count()).toBe(2);
  });

  test('the copy button is not in the page, and the address still is', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('dm-copy-email')).toBeHidden();
    await expect(page.locator('footer a[href^="mailto:"]').first()).toBeVisible();
  });
});

test.describe('CopyEmail', () => {
  test('says Copied only when the copy happened, and announces it', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');

    const copy = page.locator('dm-copy-email');
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeVisible();
    /* One word is readable at a time: the others are out of the a11y tree,
       which textContent cannot see but the accessible name can. */
    await expect(copy.locator('button')).toHaveAccessibleName('Copy');

    await copy.locator('button').click();
    await expect(copy).toHaveAttribute('data-state', 'ok');
    await expect(copy.locator('[role="status"]')).toHaveText('Address copied.');

    const written = await page.evaluate(() => navigator.clipboard.readText());
    expect(written).toBe(await copy.getAttribute('data-value'));
  });
});

test.describe('HeroPad', () => {
  test('the intro draws the example line, the system following, then hands over the pen', async ({
    page,
  }) => {
    await page.goto('/');
    const pads = page.locator('dm-hero-pad');
    const hand = page.locator('[data-ink="hand"]');

    /* Drawing: the system's pen is at the head of the snapped line. */
    await expect(pads).toHaveAttribute('data-intro', '');
    await expect(page.locator('[data-tip]')).toHaveCSS('opacity', '1');
    const partway = (await hand.getAttribute('d'))?.length ?? 0;
    expect(partway).toBeGreaterThan(0);

    /* Drawn: the whole example, and the pen resting at its end. */
    await expect(pads).toHaveAttribute('data-resting', '', { timeout: 6000 });
    await expect(pads).not.toHaveAttribute('data-intro', '');
    expect((await hand.getAttribute('d'))?.length ?? 0).toBeGreaterThan(partway);
    await expect(page.locator('dm-hero-pad [data-cursor]')).toHaveCSS('opacity', '1');

    /* The type rose in on the way. */
    const rise = await page
      .locator('[data-part]')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(rise).toBe('hero-rise');
  });

  test('the grid is a 1px hairline and the strokes 2px, at every size', async ({ page }) => {
    await page.goto('/');
    const drawn = await page.locator('dm-hero-pad path').evaluateAll((all) =>
      all.map((el) => {
        const style = getComputedStyle(el);
        return {
          ink: el.getAttribute('data-ink'),
          stroke: style.stroke,
          width: style.strokeWidth,
          effect: style.vectorEffect,
          opacity: style.opacity,
        };
      }),
    );
    const strokes = drawn.filter((path) => path.ink);
    const rules = drawn.filter((path) => !path.ink);
    expect(strokes.length).toBe(2);
    expect(rules.length).toBeGreaterThan(0);
    /* Not scaled with the drawing, which is what had thinned them to nothing. */
    for (const path of drawn) expect(path.effect).toBe('non-scaling-stroke');
    for (const path of strokes) expect(path.width).toBe('2px');
    for (const path of rules) {
      expect(path).toMatchObject({ width: '1px', stroke: 'rgb(218, 218, 218)', opacity: '1' });
    }
  });

  test('drawing during the intro takes the pen at once', async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'A mouse gesture.');
    await page.goto('/');
    const pads = page.locator('dm-hero-pad');
    await expect(pads).toHaveAttribute('data-intro', '');

    const box = (await page.locator('[data-sheet="hand"]').boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 240, box.y + box.height / 3);
    await page.mouse.move(box.x + 420, box.y + box.height / 2);
    await page.mouse.up();

    await expect(pads).not.toHaveAttribute('data-intro', '');
    await page.waitForTimeout(3000);
    await expect(pads).not.toHaveAttribute('data-resting', '');
    await expect(page.locator('dm-hero-pad [role="status"]')).toContainText('snapped');
  });

  test('under reduced motion the line is simply there, the pen already resting', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('dm-hero-pad')).toHaveAttribute('data-resting', '');
    expect(
      (await page.locator('[data-ink="hand"]').getAttribute('d'))?.length ?? 0,
    ).toBeGreaterThan(100);
    const rise = await page
      .locator('[data-part]')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(rise).toBe('none');
  });

  test('a drawn line changes both strokes, and the keyboard can draw too', async ({ page }) => {
    await page.goto('/');
    const sheet = page.locator('[data-sheet="hand"]');
    const before = await page.locator('[data-ink="hand"]').getAttribute('d');

    const box = (await sheet.boundingBox())!;
    await page.mouse.move(box.x + 60, box.y + box.height * 0.7);
    await page.mouse.down();
    for (let i = 1; i <= 12; i += 1) {
      await page.mouse.move(
        box.x + 60 + i * 40,
        box.y + box.height * (0.7 - 0.35 * Math.sin(i / 4)),
      );
    }
    await page.mouse.up();

    await expect(page.locator('[data-ink="hand"]')).not.toHaveAttribute('d', before ?? '');
    await expect(page.locator('dm-hero-pad [role="status"]')).toContainText('snapped');

    await sheet.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('dm-hero-pad [role="status"]')).toHaveText('The pad is clear.');

    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowUp');
    }
    await expect(page.locator('dm-hero-pad [role="status"]')).toContainText('snapped');
  });

  test('on a touch screen the pen asks for a touch', async ({ browser }) => {
    const context = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('dm-hero-pad [data-words]')).toHaveText('Touch and drag');
    await context.close();
  });
});

test.describe('Found', () => {
  test('finds its words once, and leaves them found', async ({ page }) => {
    await page.goto('/info');
    const found = page.locator('dm-found');
    await expect(found).toHaveAttribute('data-finding', '');
    /* The passage goes faint, so there is something for the words to come out of. */
    const passage = page.locator('dm-found .passage');
    await expect(passage).not.toHaveCSS('color', 'rgb(107, 107, 107)');
    /* And when the sequence is over the ink is the markup's own again. */
    await expect(found).not.toHaveAttribute('data-finding', '', { timeout: 4000 });
    await expect(page.locator('.part[data-found]').first()).toHaveCSS('color', 'rgb(22, 22, 22)');
    /* Faint is too faint to read by: the passage settles where it can be. */
    await expect(passage).toHaveCSS('color', 'rgb(107, 107, 107)');
  });

  test('under reduced motion it never starts', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/info');
    await page.waitForTimeout(300);
    expect(await page.locator('dm-found').getAttribute('data-finding')).toBeNull();
    await expect(page.locator('.part[data-found]').first()).toHaveCSS('color', 'rgb(22, 22, 22)');
    await context.close();
  });
});

test.describe('ThreeSquares', () => {
  test('a square pulled clear changes the overlaps, the line and the statement', async ({
    page,
  }) => {
    await page.goto('/info');
    /*
     * Into view first. page.mouse works in viewport coordinates, so a stage
     * below the fold is dragged at a point outside the window and nothing
     * moves. The passage above it is content and can be any length — when
     * Dimitar's real Found text went in, it grew enough to push the stage off
     * the first screen and this test started failing for no reason of its own.
     */
    await page.locator('[data-field]').scrollIntoViewIfNeeded();
    const field = (await page.locator('[data-field]').boundingBox())!;
    const square = (await page.locator('[data-square="2"]').boundingBox())!;

    await expect(page.locator('.statement')).toHaveCSS('color', 'rgb(22, 22, 22)');
    const atRest = await page.locator('.line').first().textContent();

    await page.mouse.move(square.x + square.width / 2, square.y + square.height / 2);
    await page.mouse.down();
    await page.mouse.move(field.x + field.width - 20, field.y + field.height - 10, { steps: 10 });
    await page.mouse.up();

    /*
     * How many pairs are left depends on the stage: a phone's is taller, so
     * the same corner clears more. What must hold everywhere is that the
     * middle is gone, and with it the statement's claim.
     */
    await expect(page.locator('[data-middle][data-on]')).toHaveCount(0);
    await expect(page.locator('.statement')).toHaveCSS('color', 'rgb(107, 107, 107)');
    /*
     * That the line changed, not what it says. It used to match on the word
     * "pair", which was in the placeholder copy and is in none of the real
     * lines — the test broke the moment Dimitar's own words went in. A line
     * is content; this island's job is to pick the right one.
     */
    const pulled = page.locator('.line').first();
    await expect(pulled).not.toHaveText(atRest ?? '');
    await expect(pulled).not.toBeEmpty();
    await expect(page.locator('dm-three-squares [role="status"]')).toContainText('overlap');
  });

  test('the arrow keys move a square and settle it on the grid', async ({ page }) => {
    await page.goto('/info');
    const square = page.locator('[data-square="0"]');
    await square.focus();
    const before = await square.getAttribute('style');

    for (let i = 0; i < 8; i += 1) await page.keyboard.press('Shift+ArrowLeft');

    await expect(square).not.toHaveAttribute('style', before ?? '');
    /* On a thirtieth of its side, to the pixel its edge is drawn on. */
    await expect
      .poll(() =>
        square.evaluate((el: HTMLElement) => {
          const step = el.offsetWidth / 30;
          return Math.abs(el.offsetLeft - Math.round(el.offsetLeft / step) * step);
        }),
      )
      .toBeLessThanOrEqual(0.5);
  });

  test('the edge of the square pointed at, and only that one, turns Signal', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'phone', 'A mouse gesture.');
    await page.goto('/info');
    await page.locator('[data-field]').scrollIntoViewIfNeeded();
    const edges = () =>
      page
        .locator('[data-square]')
        .evaluateAll((all) => all.map((el) => getComputedStyle(el).borderTopColor));
    const ink = 'rgb(22, 22, 22)';
    const signal = 'rgb(59, 75, 255)';
    expect(await edges()).toEqual([ink, ink, ink]);

    const design = (await page.locator('[data-square="0"]').boundingBox())!;
    await page.mouse.move(design.x + 20, design.y + design.height / 2);
    await expect.poll(edges).toEqual([signal, ink, ink]);
    await expect(page.locator('dm-three-squares [data-cursor]')).toHaveAttribute('data-on', '');

    /* Held, it keeps the colour, whatever it is dragged under. */
    await page.mouse.down();
    await page.mouse.move(design.x + design.width, design.y + design.height / 2, { steps: 6 });
    await expect.poll(edges).toEqual([signal, ink, ink]);
    await page.mouse.up();
  });
});

test.describe('Cta', () => {
  test('one word changes in place, always one space before the rest, the line never taller', async ({
    page,
  }) => {
    await page.goto('/');
    const cta = page.locator('dm-cta');
    await cta.scrollIntoViewIfNeeded();
    await expect(cta).toHaveAttribute('data-live', '');

    /* A screen reader hears the whole sentence once, every word in it. */
    await expect(cta.locator('.visually-hidden')).toHaveText(
      /^Let.s design, build, scale together\.$/,
    );

    /* Sample through two changes: the word shown, its gap to the tail, the line's height. */
    const samples = await cta.evaluate(async (host) => {
      const cells = [...host.querySelectorAll<HTMLElement>('[data-word]')];
      const tail = host.querySelector('[data-slot] + span')!;
      const line = host.querySelector('.line')!;
      const out: { word: string; gap: number; height: number; settled: boolean }[] = [];
      for (let i = 0; i < 70; i += 1) {
        const on = cells.find((c) => c.dataset['state'] === 'on' || c.dataset['state'] === 'in')!;
        out.push({
          word: on.textContent ?? '',
          gap: tail.getBoundingClientRect().left - on.getBoundingClientRect().right,
          height: line.getBoundingClientRect().height,
          settled: cells.some((c) => c.dataset['state'] === 'on'),
        });
        await new Promise((r) => setTimeout(r, 100));
      }
      return out;
    });

    const settled = samples.filter((s) => s.settled);
    /* It moved on from the first word… */
    expect(new Set(settled.map((s) => s.word)).size).toBeGreaterThan(1);
    /* …each word, once settled, sits one plain space from " together."… */
    for (const s of settled) expect(Math.abs(s.gap)).toBeLessThan(1);
    /* …and the line, so the page under it, never changed height. */
    expect(new Set(samples.map((s) => Math.round(s.height))).size).toBe(1);
  });

  test('the first round is quicker than the ones after it', async ({ page }) => {
    await page.goto('/');
    const cta = page.locator('dm-cta');
    await cta.scrollIntoViewIfNeeded();
    /* When each new word comes in: three in the first round, one after it. */
    const at = await cta.evaluate(
      (host) =>
        new Promise<number[]>((done) => {
          const times: number[] = [];
          new MutationObserver((all) => {
            if (!all.some((m) => (m.target as HTMLElement).dataset['state'] === 'in')) return;
            times.push(performance.now());
            if (times.length === 4) done(times);
          }).observe(host, { subtree: true, attributeFilter: ['data-state'] });
        }),
    );
    expect(at[1]! - at[0]!).toBeLessThan(1600);
    expect(at[2]! - at[1]!).toBeLessThan(1600);
    expect(at[3]! - at[2]!).toBeGreaterThan(2800);
  });

  test('under reduced motion it reads the line as written', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/');
    const cta = page.locator('dm-cta');
    await cta.scrollIntoViewIfNeeded();
    await page.waitForTimeout(3200);
    await expect(cta).not.toHaveAttribute('data-live', '');
    await expect(cta.locator('[data-word][data-state="on"]')).toHaveText('design');
    await context.close();
  });
});

test.describe('RolesTabs', () => {
  test('the roles are tabs: one open, arrows walk them, one tab stop', async ({ page }) => {
    await page.goto('/info');

    const rows = page.locator('[data-row]');
    const panels = page.locator('[data-panel]');
    const count = await rows.count();
    expect(count).toBeGreaterThan(1);

    /* It opens on the role being done now, and only that panel is shown. */
    await expect(page.locator('[data-panel]:not([hidden])')).toHaveCount(1);
    const opened = Number(await page.locator('dm-roles').getAttribute('data-open'));
    await expect(rows.nth(opened)).toHaveAttribute('aria-selected', 'true');
    await expect(panels.nth(opened)).toBeVisible();

    /* Picking one shows its words and marks its row. */
    await rows.first().click();
    await expect(rows.first()).toHaveAttribute('aria-selected', 'true');
    await expect(panels.first()).toBeVisible();
    await expect(panels.nth(opened)).toBeHidden();

    /* One tab stop: the chosen row. The arrows reach the rest. */
    expect(await rows.evaluateAll((all) => all.filter((row) => row.tabIndex === 0).length)).toBe(1);

    await rows.first().press('ArrowDown');
    await expect(rows.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(rows.nth(1)).toBeFocused();

    await rows.nth(1).press('End');
    await expect(rows.nth(count - 1)).toHaveAttribute('aria-selected', 'true');

    /* And it wraps, the way the canvas walks them. */
    await rows.nth(count - 1).press('ArrowDown');
    await expect(rows.first()).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('the viewer over the board', () => {
  test('opens a piece, steps it, and gives the card back its focus', async ({ page }) => {
    await page.goto('/pieces');
    const card = page.locator('[data-board] a[href]').first();
    const href = await card.getAttribute('href');

    await card.click();
    const layer = page.locator('dialog[data-layer]');
    await expect(layer).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${href}$`));

    /* One slide at a time, and the others are out of the page entirely. */
    const shown = await layer
      .locator('[data-slide]')
      .evaluateAll((all) => all.map((one) => getComputedStyle(one).visibility));
    expect(shown.filter((v) => v === 'visible')).toHaveLength(1);

    await page.keyboard.press('ArrowRight');
    await expect(layer.locator('[data-at-label]')).toHaveText('2');
    /* The caption under the stage is the slide's own description. */
    await expect(layer.locator('[data-caption]')).toContainText('slide 2');

    await page.keyboard.press('Escape');
    await expect(layer).toBeHidden();
    await expect(page).toHaveURL(/\/pieces$/);
    await expect(card).toBeFocused();
  });

  /*
   * The layer adopts the fetched page's stylesheets into the head. Astro had
   * put this page's own CSS at the end of the body, so an adopted block that
   * opened with the layout layer became the document's FIRST layer
   * declaration — which fixed layout ahead of reset, and the reset's
   * `* { padding: 0 }` then beat `.wrap`. Every wrap on the page lost its
   * side margins, and kept losing them after the layer closed, because the
   * adopted node stays. BaseLayout now states the order first in the head.
   */
  test('leaves the page exactly as it found it', async ({ page }) => {
    await page.goto('/pieces');
    const wrap = page.locator('main.wrap').first();
    const padding = async (): Promise<string> =>
      wrap.evaluate((el) => getComputedStyle(el).paddingInline);

    const before = await padding();
    expect(before).not.toBe('0px');

    await page.locator('[data-board] a[href]').first().click();
    await expect(page.locator('dialog[data-layer]')).toBeVisible();
    /* The page behind is held still, and keeps the scrollbar's width. */
    await expect
      .poll(async () => page.evaluate(() => document.documentElement.style.overflow))
      .toBe('hidden');
    expect(await padding()).toBe(before);

    await page.locator('[data-close]').click();
    await expect(page.locator('dialog[data-layer]')).toBeHidden();

    /* The lock comes off with the dialog's own close event, a tick later. */
    await expect
      .poll(async () => page.evaluate(() => document.documentElement.style.overflow))
      .toBe('');
    expect(await padding()).toBe(before);

    /* Not just this element: the cascade order itself has to be intact. */
    const fresh = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.className = 'wrap';
      document.body.append(probe);
      const value = getComputedStyle(probe).paddingInline;
      probe.remove();
      return value;
    });
    expect(fresh).toBe(before);
  });

  test('back and forward work the layer', async ({ page }) => {
    await page.goto('/pieces');
    await page.locator('[data-board] a[href]').first().click();
    await expect(page.locator('dialog[data-layer]')).toBeVisible();

    await page.goBack();
    await expect(page.locator('dialog[data-layer]')).toBeHidden();
    await expect(page).toHaveURL(/\/pieces$/);
  });
});

test.describe('the piece viewer', () => {
  test('the strip steps the stage, and the arrows are one pair', async ({ page }) => {
    await page.goto('/pieces/piece-one');

    const stage = page.locator('[data-slides]');
    const thumbs = page.locator('[data-thumb]');
    await expect(stage).toHaveAttribute('data-at', '0');
    await expect(thumbs.first()).toHaveAttribute('aria-current', 'true');

    /* A thumbnail steps the stage rather than jumping the page to the slide. */
    await thumbs.nth(1).click();
    await expect(stage).toHaveAttribute('data-at', '1');
    await expect(thumbs.nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(thumbs.first()).not.toHaveAttribute('aria-current', 'true');
    expect(new URL(page.url()).hash).toBe('');

    /* The arrows are two boxes sharing one hairline: they touch exactly. */
    const arrows = page.locator('.arrows .arrow');
    await expect(arrows).toHaveCount(2);
    const boxes = await arrows.evaluateAll((all) => all.map((a) => a.getBoundingClientRect()));
    expect(boxes[1]!.left - boxes[0]!.right).toBeCloseTo(-1, 0);

    await arrows.first().click();
    await expect(stage).toHaveAttribute('data-at', '0');
  });
});

test.describe('FilterBar', () => {
  test('filters in place, keeps the board, and the address agrees', async ({ page }) => {
    await page.goto('/pieces');
    expect(await page.locator('[data-board] .cell').count()).toBe(6);

    await page.locator('[data-filters] a', { hasText: 'Identity' }).first().click();

    await expect(page).toHaveURL(/\/pieces\/type\/identity$/);
    await expect(page.locator('[data-board] .cell')).toHaveCount(2);
    await expect(page.locator('[data-count-label]')).toHaveText(/2 pieces/i);
    await expect(page.locator('dm-filter-bar [role="status"]')).toContainText('2 pieces');

    await page.goBack();
    await expect(page.locator('[data-board] .cell')).toHaveCount(6);
  });

  test('a filtered page loaded directly says the same thing', async ({ page }) => {
    await page.goto('/pieces/type/identity');
    await expect(page.locator('[data-board] .cell')).toHaveCount(2);
    await expect(page.locator('[data-filters] [aria-current="page"]')).toContainText('Identity');
  });
});

test.describe('The board, as the canvas has it', () => {
  test('a piece card says "Open" only when pointed at; a filter brings its pieces up', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'phone', 'Pointer behaviour.');
    await page.goto('/pieces');
    const first = page.locator('[data-board] a.card').first();
    await expect(first.locator('.action')).toBeHidden();
    await first.hover();
    await expect(first.locator('.action')).toBeVisible();
    /* "Open" takes the count's place; the client, type and year stay. */
    await expect(first.locator('.tally')).toBeHidden();
    await expect(first.locator('.kicker .meta')).toBeVisible();

    await page.locator('[data-filters] a[href="/pieces/type/identity"]').click();
    await expect(page).toHaveURL(/\/pieces\/type\/identity$/);
    const board = page.locator('[data-board]');
    await expect(board).toHaveAttribute('data-arriving', '');
    const animation = await board
      .locator('.cell')
      .first()
      .evaluate((cell) => getComputedStyle(cell).animationName);
    expect(animation).toBe('board-rise');
  });

  test('a swipe steps the viewer; a vertical drag does not', async ({ page }) => {
    await page.goto('/pieces/piece-one');
    const counter = page.locator('dm-viewer [data-at-label]');
    await expect(counter).toHaveText('1');

    const swipe = (dx: number, dy: number) =>
      page.locator('dm-viewer [data-slides]').evaluate(
        (stage, [dx, dy]) => {
          const box = stage.getBoundingClientRect();
          const x = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          const at = { bubbles: true, isPrimary: true };
          stage.dispatchEvent(new PointerEvent('pointerdown', { ...at, clientX: x, clientY: y }));
          stage.dispatchEvent(
            new PointerEvent('pointerup', { ...at, clientX: x + dx, clientY: y + dy }),
          );
        },
        [dx, dy] as const,
      );

    await swipe(30, 120);
    await expect(counter).toHaveText('1');
    await swipe(-120, 6);
    await expect(counter).toHaveText('2');
  });

  test('the layer grows from the card, and a click beside the work closes it', async ({
    page,
  }, info) => {
    test.skip(
      info.project.name === 'phone',
      'The layer is the same on a phone; one width is enough.',
    );
    await page.goto('/pieces');
    const card = page.locator('[data-board] a.card').first();
    const box = await card.boundingBox();
    await card.click();
    const layer = page.locator('[data-layer]');
    await expect(layer).toHaveAttribute('open', '');

    const origin = await page
      .locator('[data-sheet]')
      .evaluate((sheet) => getComputedStyle(sheet).transformOrigin.split(' ').map(parseFloat));
    expect(Math.abs((origin[0] ?? 0) - ((box?.x ?? 0) + (box?.width ?? 0) / 2))).toBeLessThan(2);

    /*
     * The middle of the wider letterbox — stage, not work. Where the picture
     * happens to fill the stage exactly there is no bare stage to click.
     */
    const clicked = await page
      .locator('[data-sheet] [data-slide] img')
      .first()
      .evaluate((img: HTMLImageElement) => {
        const box = img.getBoundingClientRect();
        const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
        const spareX = (box.width - img.naturalWidth * scale) / 2;
        const spareY = (box.height - img.naturalHeight * scale) / 2;
        if (Math.max(spareX, spareY) < 8) return false;
        const at =
          spareX > spareY
            ? { clientX: box.left + spareX / 2, clientY: box.top + box.height / 2 }
            : { clientX: box.left + box.width / 2, clientY: box.top + spareY / 2 };
        img.dispatchEvent(new MouseEvent('click', { bubbles: true, ...at }));
        return true;
      });
    test.skip(!clicked, 'The picture fills the stage at this width: no bare stage.');
    await expect(layer).not.toHaveAttribute('open', '');
    await expect(page).toHaveURL(/\/pieces$/);
  });
});
